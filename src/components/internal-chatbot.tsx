
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bot, User, MessageSquare, Send, Paperclip, X, Sparkles, Wand2, CheckCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { UserRequest, LoginHistoryEntry, Role, User as UserType, Student, Staff, Workflow, GrievanceType, ApprovalItem, StudentProfile } from "@/lib/data";
import { saveRequest, getLoginHistory, getAllRequests, getUserByEmail, getStudentByEmail, getFacultyMappings, getStaffByEmail, getWorkflows, getRequestById, getGrievanceTypes, saveGrievance, updateRequest, saveNotification, getAllStudents } from "@/lib/storage";
import QRCode from 'qrcode';
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "./ui/badge";
import { getStatusClass } from "@/lib/data";

interface Message {
  id: string;
  type: 'text' | 'action' | 'history' | 'qr' | 'requests' | 'approvals' | 'mentees';
  text?: string;
  sender: 'bot' | 'user';
  options?: { text: string; action: string; payload?: any }[];
  history?: LoginHistoryEntry[];
  requests?: UserRequest[];
  qrData?: string;
  approvals?: ApprovalItem[];
  mentees?: StudentProfile[];
}

type ConversationState = 
  | 'idle'
  // Service Request Flows
  | 'awaiting_service_request_option'
  | 'creating_request'
  | 'awaiting_request_type'
  | 'awaiting_leave_reason'
  | 'awaiting_leave_from_date'
  | 'awaiting_leave_to_date'
  | 'awaiting_leave_body'
  | 'awaiting_leave_attachment'
  | 'awaiting_medical_reason'
  | 'awaiting_medical_from_date'
  | 'awaiting_medical_to_date'
  | 'awaiting_medical_attachment'
  | 'awaiting_od_body'
  | 'awaiting_bonafide_purpose'
  | 'awaiting_bonafide_parent_name'
  | 'awaiting_bonafide_parent_relation'
  | 'awaiting_bonafide_details'
  // Grievance Flows
  | 'awaiting_grievance_type'
  | 'awaiting_grievance_field_input'
  // Confidential Report Flows
  | 'awaiting_confidential_report_type'
  | 'awaiting_confidential_report_person'
  | 'awaiting_confidential_report_description'
  | 'awaiting_confidential_report_evidence'
  // Approval Flow
  | 'awaiting_rejection_reason'
  ;


export function InternalChatbot() {
  const router = useRouter();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);

  // State for conversation flow
  const [conversationState, setConversationState] = useState<ConversationState>('idle');
  const [requestData, setRequestData] = useState<Partial<UserRequest>>({});
  const [grievanceData, setGrievanceData] = useState<Record<string, any>>({});
  const [grievanceFields, setGrievanceFields] = useState<GrievanceType['fields']>([]);
  const [currentGrievanceFieldIndex, setCurrentGrievanceFieldIndex] = useState(0);
  const [pendingRejection, setPendingRejection] = useState<UserRequest | null>(null);

  
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addMessage = (message: Omit<Message, 'id'>) => {
    setMessages(prev => [...prev, { ...message, id: `msg-${Date.now()}-${Math.random()}` }]);
  };

  const initializeChat = useCallback(() => {
    if (messages.length === 0 && currentUser) {
      
      let baseOptions = [
          { text: 'Service Requests', action: 'menu_service_requests' },
          { text: 'Notifications', action: 'navigate', payload: '/notifications' },
          { text: 'Feedback', action: 'navigate', payload: '/feedback' },
          { text: 'Lodge a Grievance', action: 'menu_grievance' },
          { text: 'Submit a Confidential Report', action: 'menu_confidential_report' },
      ];

      addMessage({
        sender: 'bot',
        type: 'action',
        text: `Hello, ${currentUser?.name}! I'm your internal assistant. Please select an option below or type the corresponding number:`,
        options: baseOptions.map((opt, index) => ({...opt, text: `${index + 1}. ${opt.text}`})),
      });
    }
  }, [currentUser, messages.length]);

  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    if (email) {
      setCurrentUser(getUserByEmail(email));
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && currentUser && messages.length === 0) {
      initializeChat();
    }
  }, [isOpen, currentUser, messages.length, initializeChat]);

  useEffect(() => {
    if (scrollAreaRef.current) {
        const scrollEl = scrollAreaRef.current.querySelector("div");
        if(scrollEl) {
            scrollEl.scrollTo({ top: scrollEl.scrollHeight, behavior: "smooth" });
        }
    }
  }, [messages, isBotTyping]);


  const handleAction = async (action: string, payload?: any) => {
    switch(action) {
        case 'navigate':
            setIsOpen(false);
            router.push(payload);
            break;
        case 'menu_service_requests':
            setConversationState('awaiting_service_request_option');
            addMessage({ sender: 'bot', type: 'action', text: 'What would you like to do?', options: [
                { text: 'Create a New Request', action: 'start_create_request' },
                { text: 'View My Requests', action: 'view_requests' },
            ]});
            break;
        case 'menu_grievance':
            const grievanceTypes = getGrievanceTypes();
            setConversationState('awaiting_grievance_type');
            addMessage({ sender: 'bot', type: 'action', text: 'Please select the type of grievance:', options: grievanceTypes.map(gt => ({
                text: gt.name,
                action: 'select_grievance_type',
                payload: gt.id
            }))});
            break;
        case 'menu_confidential_report':
             setConversationState('awaiting_confidential_report_type');
            addMessage({ sender: 'bot', type: 'action', text: 'Which type of incident would you like to report?', options: [
                { text: 'Harassment', action: 'select_confidential_report_type', payload: 'harassment' },
                { text: 'POSH Violation', action: 'select_confidential_report_type', payload: 'posh' },
                { text: 'Ragging', action: 'select_confidential_report_type', payload: 'ragging' },
            ]});
            break;
        case 'start_create_request':
            setConversationState('awaiting_request_type');
            addMessage({ sender: 'bot', type: 'action', text: 'Of course. What type of request would you like to create?', options: [
                { text: 'Leave Request', action: 'select_request_type', payload: 'leave' },
                { text: 'Medical Leave', action: 'select_request_type', payload: 'medical' },
                { text: 'On-Duty (OD)', action: 'select_request_type', payload: 'on-duty' },
                { text: 'Bonafide Certificate', action: 'select_request_type', payload: 'bonafide' },
            ]});
            break;
        case 'select_request_type':
             setRequestData({ requestType: payload });
             switch(payload) {
                case 'leave': setConversationState('awaiting_leave_reason'); addMessage({ sender: 'bot', type: 'text', text: 'Got it. What is the reason for your leave?' }); break;
                case 'medical': setConversationState('awaiting_medical_reason'); addMessage({ sender: 'bot', type: 'text', text: 'Understood. What is the reason for your medical leave?' }); break;
                case 'on-duty': setConversationState('awaiting_od_body'); addMessage({ sender: 'bot', type: 'text', text: 'Okay. Please describe the details of your on-duty request.' }); break;
                case 'bonafide': setConversationState('awaiting_bonafide_purpose'); addMessage({ sender: 'bot', type: 'action', text: 'Certainly. What is the purpose of this certificate?', options: [ { text: 'Education Loan', action: 'select_bonafide_purpose', payload: 'Loan' }, { text: 'Passport', action: 'select_bonafide_purpose', payload: 'Passport' }, { text: 'Visa', action: 'select_bonafide_purpose', payload: 'Visa' }, { text: 'Travel Concession', action: 'select_bonafide_purpose', payload: 'Travel' }, { text: 'Other', action: 'select_bonafide_purpose', payload: 'Other' }, ]}); break;
             }
            break;
        case 'select_bonafide_purpose':
            setRequestData(prev => ({ ...prev, purpose: payload }));
            setConversationState('awaiting_bonafide_parent_name');
            addMessage({ sender: 'bot', type: 'text', text: 'Great. What is your parent or guardian\'s full name?' });
            break;
        case 'view_requests':
            const userRequests = getAllRequests().filter(r => r.studentId === currentUser?.email);
            if(userRequests.length === 0) { addMessage({ sender: 'bot', type: 'text', text: "You haven't submitted any requests yet." }); resetConversation(); return; }
            addMessage({ sender: 'bot', type: 'requests', requests: userRequests });
            break;
        case 'view_login_history':
            const history = getLoginHistory().filter(h => h.userEmail === currentUser?.email);
            addMessage({ sender: 'bot', type: 'history', history: history });
            break;
        case 'investigate_log':
            toast({ title: 'Log Reported', description: 'The security team has been notified.' });
            break;
        case 'view_qr':
            const request = getRequestById(payload);
            if (request?.signatureId) {
                const qrString = JSON.stringify({ requestId: request.id, approverName: request.approverName, approvalTimestamp: request.approvalTimestamp, signatureId: request.signatureId, });
                const qrDataUrl = await QRCode.toDataURL(qrString);
                addMessage({ sender: 'bot', type: 'qr', qrData: qrDataUrl, text: `QR Code for Request ID: ${payload}` });
            } else {
                 addMessage({ sender: 'bot', type: 'text', text: "Sorry, a valid QR code is not available for this request." });
            }
            break;
        case 'select_grievance_type':
            const allTypes = getGrievanceTypes();
            const selectedType = allTypes.find(t => t.id === payload);
            if (selectedType) {
                setGrievanceData({ grievanceTypeId: selectedType.id, grievanceTypeName: selectedType.name, severity: selectedType.severity });
                setGrievanceFields(selectedType.fields);
                setCurrentGrievanceFieldIndex(0);
                setConversationState('awaiting_grievance_field_input');
                addMessage({ sender: 'bot', type: 'text', text: selectedType.fields[0].label });
            }
            break;
        case 'select_confidential_report_type':
             setGrievanceData({ grievanceTypeId: payload, grievanceTypeName: payload.charAt(0).toUpperCase() + payload.slice(1) + " Report", severity: 'critical' });
             setConversationState('awaiting_confidential_report_person');
             addMessage({ sender: 'bot', type: 'text', text: 'Understood. Please state the name(s) of the person(s) involved.' });
            break;
        case 'approve_request':
            handleApproval(payload, 'Approved');
            break;
        case 'reject_request':
            setPendingRejection(payload);
            setConversationState('awaiting_rejection_reason');
            addMessage({ sender: 'bot', type: 'text', text: 'Please provide a reason for the rejection.' });
            break;
    }
  };
  
  const handleApproval = (request: UserRequest, action: 'Approved' | 'Rejected', reason?: string) => {
    if (!currentUser) return;
    
    const updatedRequest: UserRequest = {
      ...request,
      status: action,
      approverId: currentUser.role,
      approverName: currentUser.name,
      approvalTimestamp: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      signatureId: action === 'Approved' ? `SIG-${request.id}-${Date.now()}` : undefined,
      rejectionReason: action === 'Rejected' ? reason : undefined,
    };

    updateRequest(updatedRequest);
    
    saveNotification({
      message: `Your request ${request.id} (${request.requestType}) has been ${action.toLowerCase()}.${action === 'Rejected' && reason ? ` Reason: ${reason}` : ''}`,
      targetUser: request.studentId,
      type: action === 'Approved' ? 'request_approved' : 'request_rejected'
    });

    toast({
      title: `Request ${action}`,
      description: `Request ID ${request.id} has been ${action.toLowerCase()}.`,
    });
    
    addMessage({ sender: 'bot', type: 'text', text: `Request ${request.id} has been ${action}. I will now reset.` });
    resetConversation();
  };

  const handleUserInput = (text: string) => {
    addMessage({ sender: 'user', type: 'text', text: text });
    if(text.toLowerCase() === 'exit') {
        addMessage({ sender: 'bot', type: 'text', text: 'Operation cancelled.' });
        resetConversation();
        return;
    }

    if (conversationState === 'idle') {
        const num = parseInt(text);
        if(!isNaN(num)) {
            const menuOptions = messages[messages.length - 1]?.options;
            if (menuOptions && num > 0 && num <= menuOptions.length) {
                const selectedOption = menuOptions[num-1];
                handleAction(selectedOption.action, selectedOption.payload);
                return;
            }
        }
    }


    let nextState: ConversationState = 'idle';
    let botMessage = '';

    switch(conversationState) {
        case 'awaiting_rejection_reason':
            if(pendingRejection) {
                handleApproval(pendingRejection, 'Rejected', text);
            }
            return;
        case 'awaiting_leave_reason': setRequestData(prev => ({ ...prev, reason: text })); nextState = 'awaiting_leave_from_date'; botMessage = 'Thanks. What is the start date for your leave? (YYYY-MM-DD)'; break;
        case 'awaiting_leave_from_date': setRequestData(prev => ({ ...prev, dateFrom: text })); nextState = 'awaiting_leave_to_date'; botMessage = 'And the end date? (YYYY-MM-DD)'; break;
        case 'awaiting_leave_to_date': setRequestData(prev => ({ ...prev, dateTo: text })); nextState = 'awaiting_leave_body'; botMessage = 'Please provide any additional details for your request. (Optional: type "skip")'; break;
        case 'awaiting_leave_body': setRequestData(prev => ({ ...prev, requestText: text.toLowerCase() === 'skip' ? '' : text })); nextState = 'awaiting_leave_attachment'; botMessage = 'Would you like to attach a document? (Optional, type "skip" or use the attachment button).'; break;
        case 'awaiting_leave_attachment': if (text.toLowerCase() === 'skip') { finalizeRequest(requestData); } else { addMessage({ sender: 'bot', type: 'text', text: 'Please use the attachment button to upload a file.' }); } return;

        case 'awaiting_medical_reason': setRequestData(prev => ({ ...prev, reason: text })); nextState = 'awaiting_medical_from_date'; botMessage = 'Thanks. What is the start date for your medical leave? (YYYY-MM-DD)'; break;
        case 'awaiting_medical_from_date': setRequestData(prev => ({ ...prev, dateFrom: text })); nextState = 'awaiting_medical_to_date'; botMessage = 'And the end date? (YYYY-MM-DD)'; break;
        case 'awaiting_medical_to_date': setRequestData(prev => ({ ...prev, dateTo: text })); nextState = 'awaiting_medical_attachment'; botMessage = 'Please attach your medical document (e.g., doctor\'s note). This is required.'; addMessage({ sender: 'bot', type: 'text', text: botMessage }); return;
        
        case 'awaiting_od_body': finalizeRequest({ ...requestData, requestText: text }); return;

        case 'awaiting_bonafide_parent_name': setRequestData(prev => ({ ...prev, parentName: text })); nextState = 'awaiting_bonafide_parent_relation'; addMessage({ sender: 'bot', type: 'action', text: 'Thank you. What is your relationship?', options: [ { text: 'Son of', action: 'select_parent_relation', payload: 'S/o' }, { text: 'Daughter of', action: 'select_parent_relation', payload: 'D/o' }, { text: 'Guardian of', action: 'select_parent_relation', payload: 'G/o' }, ]}); return;
        case 'awaiting_bonafide_details': finalizeRequest({ ...requestData, bonafideRequestBody: text.toLowerCase() === 'skip' ? '' : text }); return;
        case 'awaiting_grievance_field_input':
            const currentField = grievanceFields[currentGrievanceFieldIndex];
            const updatedGrievanceData = { ...grievanceData, [currentField.id]: text };
            setGrievanceData(updatedGrievanceData);

            if (currentGrievanceFieldIndex < grievanceFields.length - 1) {
                const nextIndex = currentGrievanceFieldIndex + 1;
                setCurrentGrievanceFieldIndex(nextIndex);
                addMessage({ sender: 'bot', type: 'text', text: grievanceFields[nextIndex].label });
            } else {
                finalizeGrievance(updatedGrievanceData);
            }
            return;
        case 'awaiting_confidential_report_person': setGrievanceData(prev => ({ ...prev, personInvolved: text })); setConversationState('awaiting_confidential_report_description'); addMessage({ sender: 'bot', type: 'text', text: 'Please describe the incident in detail.' }); return;
        case 'awaiting_confidential_report_description': setGrievanceData(prev => ({ ...prev, description: text })); setConversationState('awaiting_confidential_report_evidence'); addMessage({ sender: 'bot', type: 'text', text: 'You can upload evidence (e.g., screenshot) if you have any. Or type "skip".' }); return;
        case 'awaiting_confidential_report_evidence': if(text.toLowerCase() === 'skip') { finalizeGrievance(grievanceData); } else { addMessage({sender: 'bot', type: 'text', text: 'Please use the attachment button to upload evidence.'}); } return;
        case 'awaiting_service_request_option':
             if (text === '1') { handleAction('start_create_request'); }
             else if (text === '2') { handleAction('view_requests'); }
             else { addMessage({ sender: 'bot', type: 'text', text: "Invalid option. Please type 1 or 2, or click the buttons." }); }
             return;
    }
    
    setConversationState(nextState);
    if(botMessage) { addMessage({ sender: 'bot', type: 'text', text: botMessage }); }
  };

  const handleAttachment = (attachment: { name: string, dataUrl: string }) => {
    const updatedRequestData = { ...requestData, attachmentName: attachment.name, attachmentUrl: attachment.dataUrl };
    addMessage({ sender: 'user', type: 'text', text: `Uploaded: ${attachment.name}` });

    if (conversationState === 'awaiting_medical_attachment' || conversationState === 'awaiting_leave_attachment') {
        finalizeRequest(updatedRequestData);
    }
    if (conversationState === 'awaiting_confidential_report_evidence') {
        finalizeGrievance({ ...grievanceData, evidence: attachment.name, evidenceUrl: attachment.dataUrl });
    }
  }
  
  const finalizeRequest = (finalData: Partial<UserRequest>) => {
     if (!currentUser) return;
     const requestId = `REQ-${Date.now().toString().slice(-6)}`;
     const workflow = getWorkflows().find(wf => wf.id === finalData.requestType);
     const requestToSave = {
        ...requestData,
        ...finalData,
        id: requestId,
        studentId: currentUser.email,
        studentName: currentUser.name,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        workflow: workflow ? workflow.steps.map(step => ({ role: step, status: 'Pending' })) : [],
        workflowHistory: [],
     }
     saveRequest(requestToSave as UserRequest);
     addMessage({ sender: 'bot', type: 'text', text: `Your request (${requestId}) has been submitted successfully! I'll reset our conversation now.` });
     resetConversation();
  }

  const finalizeGrievance = (finalData: Record<string, any>) => {
      if(!currentUser) return;
      saveGrievance({
          id: `GRV-${Date.now()}`,
          userId: currentUser.email,
          userName: currentUser.name,
          grievanceTypeId: finalData.grievanceTypeId,
          grievanceTypeName: finalData.grievanceTypeName,
          severity: finalData.severity,
          status: "Submitted",
          submittedAt: new Date().toISOString(),
          data: finalData,
          isAnonymous: false,
      });
      addMessage({ sender: 'bot', type: 'text', text: 'Your grievance has been submitted confidentially. I will now reset.' });
      resetConversation();
  }
  
  const resetConversation = () => {
    setConversationState('idle');
    setRequestData({});
    setGrievanceData({});
    setGrievanceFields([]);
    setCurrentGrievanceFieldIndex(0);
    setPendingRejection(null);
    setTimeout(() => {
       setMessages([]);
       initializeChat();
    }, 2000);
  }

  const handleSend = () => {
    if(input.trim() === "") return;
    handleUserInput(input.trim());
    setInput("");
  }
  
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        handleAttachment({ name: file.name, dataUrl });
      };
      reader.readAsDataURL(file);
    }
  };

   const handleActionWrapper = (action: string, payload?: any) => {
    if (payload && typeof payload === 'string') {
      addMessage({ sender: 'user', type: 'text', text: `Selected: ${payload.charAt(0).toUpperCase() + payload.slice(1)}` });
    }
    handleAction(action, payload);
  };
  
  const handleRelationSelect = (action: string, payload: any) => {
      setRequestData(prev => ({...prev, parentRelation: payload}));
      addMessage({ sender: 'user', type: 'text', text: `Selected relation: ${payload}` });
      setConversationState('awaiting_bonafide_details');
      addMessage({ sender: 'bot', type: 'text', text: 'Any additional details for the certificate? (Optional: type "skip")'});
  }

  const isAttachmentAllowed = ['awaiting_medical_attachment', 'awaiting_leave_attachment', 'awaiting_confidential_report_evidence'].includes(conversationState);

  return (
    <>
      <Button
        className="fixed bottom-6 right-24 h-16 w-16 rounded-full shadow-lg z-50 bg-primary hover:bg-primary/90 transition-all duration-300 hover:scale-105 active:scale-100"
        size="icon"
        onClick={() => setIsOpen(true)}
        suppressHydrationWarning
      >
        <Bot className="h-8 w-8" />
        <span className="sr-only">Open Internal Assistant</span>
      </Button>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="flex flex-col w-full sm:max-w-md bg-background/95 backdrop-blur-sm p-0">
          <SheetHeader className="p-4 pb-2 border-b">
            <SheetTitle className="flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-full"> <Bot className="text-primary" /> </div>
                 Internal Assistant
            </SheetTitle>
          </SheetHeader>
          <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
              <div className="space-y-6 py-6">
                {messages.map((message) => (
                  <div key={message.id} className={cn( "flex items-start gap-3 max-w-[85%]", message.sender === 'user' ? "ml-auto flex-row-reverse" : "mr-auto" )}>
                    <Avatar className={cn("h-8 w-8 shadow-sm shrink-0", message.sender === 'user' ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground")}>
                        <AvatarFallback>{message.sender === 'user' ? <User size={18}/> : <Bot size={18}/>}</AvatarFallback>
                    </Avatar>
                    <div className={cn( "rounded-2xl p-3 text-sm shadow-md", message.sender === 'user' ? "rounded-br-none bg-primary text-primary-foreground" : "rounded-bl-none bg-card text-card-foreground border" )}>
                      {message.type === 'text' && message.text}
                      {message.type === 'action' && (
                        <div className="space-y-2">
                            {message.text && <p className="mb-2 whitespace-pre-wrap">{message.text}</p>}
                            {message.options?.map(opt => (
                                <Button key={opt.action + opt.payload} variant="secondary" size="sm" className="w-full justify-start text-left h-auto py-1" onClick={() => {
                                  if (opt.action === 'select_parent_relation') handleRelationSelect(opt.action, opt.payload);
                                  else handleActionWrapper(opt.action, opt.payload);
                                }}>
                                    {opt.text}
                                </Button>
                            ))}
                        </div>
                      )}
                      {message.type === 'history' && (
                        <div className="space-y-2">
                          <p>Here is your recent login history:</p>
                          {message.history?.map(h => ( <div key={h.id} className="p-2 border rounded-md text-xs"> <p><strong>{h.time}:</strong> {h.activity} from {h.ip} ({h.location})</p> <Button variant="link" size="sm" className="p-0 h-auto" onClick={() => handleActionWrapper('investigate_log', h.id)}>Investigate</Button> </div> ))}
                        </div>
                      )}
                       {message.type === 'requests' && (
                        <div className="space-y-2">
                          <p>Here are your requests:</p>
                          {message.requests?.map(r => ( <div key={r.id} className="p-2 border rounded-md text-xs"> <p><strong>{r.id} ({r.requestType}):</strong> Status: {r.status}</p> {r.status === 'Approved' && <Button variant="link" size="sm" className="p-0 h-auto" onClick={() => handleActionWrapper('view_qr', r.id)}>View QR</Button>} </div> ))}
                        </div>
                      )}
                       {message.type === 'approvals' && (
                         <div className="space-y-2">
                          <p>You have {message.approvals?.length} pending approvals:</p>
                          {message.approvals?.map(r => (
                            <div key={r.id} className="p-2 border rounded-md text-xs">
                              <p><strong>{r.id} ({r.studentName})</strong></p>
                              <p>Type: {r.requestType}</p>
                              <p>Submitted: {new Date(r.createdAt).toLocaleDateString()}</p>
                              <div className="flex gap-2 mt-1">
                                <Button size="sm" className="h-6 px-2 text-xs" variant="secondary" onClick={() => handleActionWrapper('approve_request', r)}>Approve</Button>
                                <Button size="sm" className="h-6 px-2 text-xs" variant="destructive" onClick={() => handleActionWrapper('reject_request', r)}>Reject</Button>
                              </div>
                            </div>
                          ))}
                        </div>
                       )}
                        {message.type === 'mentees' && (
                         <div className="space-y-2">
                          <p>You have {message.mentees?.length} mentees:</p>
                          {message.mentees?.map(m => (
                            <div key={m.regNo} className="p-2 border rounded-md text-xs">
                              <p><strong>{m.username}</strong> ({m.regNo})</p>
                              <p>{m.department.toUpperCase()} - {m.section}</p>
                            </div>
                          ))}
                        </div>
                       )}
                      {message.type === 'qr' && ( <div className="space-y-2 text-center"> <p className="text-xs">{message.text}</p> <img src={message.qrData} alt="QR Code" className="rounded-md mx-auto" /> </div> )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
             <SheetFooter className="p-4 border-t bg-background/70">
                <div className="flex items-center gap-2 w-full">
                  <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" />
                  {isAttachmentAllowed && ( <Button variant="outline" size="icon" onClick={() => fileInputRef.current?.click()}><Paperclip /></Button> )}
                  
                  {conversationState.includes('relation') ? (
                     <div className="flex gap-2 w-full">
                         <Button className="flex-1" size="sm" variant="secondary" onClick={() => handleRelationSelect('select_parent_relation', 'S/o')}>Son of</Button>
                         <Button className="flex-1" size="sm" variant="secondary" onClick={() => handleRelationSelect('select_parent_relation', 'D/o')}>Daughter of</Button>
                         <Button className="flex-1" size="sm" variant="secondary" onClick={() => handleRelationSelect('select_parent_relation', 'G/o')}>Guardian of</Button>
                     </div>
                  ) : (
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Type your message or a number..."
                        className="bg-background focus:bg-white"
                        disabled={isBotTyping || conversationState === 'awaiting_medical_attachment'}
                    />
                  )}
                    <Button onClick={handleSend} size="icon" className="shrink-0" disabled={isBotTyping || !input.trim() && !conversationState.includes('relation')}>
                        <Send className="h-4 w-4" />
                        <span className="sr-only">Send</span>
                    </Button>
                </div>
            </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
