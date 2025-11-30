

"use client";

import { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { handleProofread } from "./actions";
import type { ProofreadRequestOutput } from "@/ai/flows/proofread-request";
import { Loader2, Sparkles, Wand2, Check, AlertTriangle, User, File as FileIcon, Upload, GitBranch } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useRouter } from "next/navigation";
import { saveRequest, getWorkflows, getUserByEmail, getStudentByEmail, getFacultyMappings, getStaffByEmail } from "@/lib/storage";
import type { User as UserType, Student, Staff } from "@/lib/data";
import type { Workflow } from "@/app/developer/workflow-configurator";


const formSchema = z.object({
  requestType: z.string().min(1, "Please select a request type."),
  requestText: z.string().optional(),
  reason: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  attachment: z.any().optional(),
  eventName: z.string().optional(),
  eventPlace: z.string().optional(),
  // Bonafide specific fields
  purpose: z.string().optional(),
  parentName: z.string().optional(),
  parentRelation: z.string().optional(),
  // Add a field for the bonafide request body
  bonafideRequestBody: z.string().optional(),

}).refine(data => {
    if (['leave', 'medical', 'on-duty'].includes(data.requestType)) {
        return !!data.dateFrom && !!data.dateTo;
    }
    return true;
}, {
    message: "Both from and to dates are required.",
    path: ["dateFrom"], // Can point to one of the fields
}).refine(data => {
    if (data.requestType === 'bonafide') {
        return !!data.purpose;
    }
    return true;
}, {
    message: "Purpose is required for a bonafide certificate.",
    path: ["purpose"]
});

export function ProofreadForm() {
  const [aiResponse, setAiResponse] = useState<ProofreadRequestOutput | null>(null);
  const [isProofreading, setIsProofreading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachmentName, setAttachmentName] = useState("");
  const { toast } = useToast();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [studentProfile, setStudentProfile] = useState<Student | null>(null);
  const [facultyAdvisor, setFacultyAdvisor] = useState<Staff | null>(null);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      requestType: "",
      requestText: "",
      reason: "",
      dateFrom: "",
      dateTo: "",
      attachment: null,
      eventName: "",
      eventPlace: "",
      purpose: "",
      parentName: "",
      parentRelation: "S/o",
      bonafideRequestBody: "",
    },
  });

  useEffect(() => {
      const email = localStorage.getItem("userEmail");
      if (email) {
          const user = getUserByEmail(email);
          setCurrentUser(user);
          if (user?.role === 'student') {
              const student = getStudentByEmail(email);
              setStudentProfile(student);
              if (student && student.current) {
                  const mappings = getFacultyMappings();
                  const groupKey = `${student.current.department.toUpperCase()}-${student.current.section}`;
                  const advisorMapping = mappings[groupKey];
                  if (advisorMapping?.facultyId) {
                      setFacultyAdvisor(getStaffByEmail(advisorMapping.facultyId));
                  }
              }
          }
      }
      setWorkflows(getWorkflows());

      const params = new URLSearchParams(window.location.search);
      const prefillData = params.get('prefill');
      if (prefillData) {
        try {
          const data = JSON.parse(decodeURIComponent(prefillData));
          form.reset(data);
        } catch(e) {
            console.error("Failed to parse prefill data", e);
        }
      }

  }, [form]);
  
  const requestType = form.watch("requestType");

  const currentWorkflow = useMemo(() => {
    if (!requestType) return null;
    return workflows.find(wf => wf.id === requestType);
  }, [requestType, workflows]);


  async function onProofread() {
    const { requestType, requestText } = form.getValues();
    if (!requestType || !requestText) {
      form.trigger(["requestType", "requestText"]);
      return;
    }
    setIsProofreading(true);
    setAiResponse(null);
    const result = await handleProofread({ requestType, requestText });
    setAiResponse(result);
    setIsProofreading(false);
  }

  function applySuggestion() {
    if (aiResponse) {
      form.setValue("requestText", aiResponse.proofreadText, { shouldValidate: true });
      toast({
        title: "Suggestion Applied",
        description: "The proofread text has been applied to your request.",
      });
    }
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileDataUrl = e.target?.result as string;
        form.setValue("attachment", fileDataUrl);
        setAttachmentName(file.name);
      };
      reader.readAsDataURL(file);
    } else {
        form.setValue("attachment", null);
        setAttachmentName("");
    }
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    if (!currentUser) {
        toast({ variant: "destructive", title: "Error", description: "Could not identify current user." });
        setIsSubmitting(false);
        return;
    }

    const requestId = `REQ-${Date.now().toString().slice(-6)}`;
    const newAttachmentName = attachmentName ? `${requestId}_${attachmentName.replace(/ /g, '_')}` : "";
    const dates = values.dateFrom && values.dateTo ? { from: new Date(values.dateFrom), to: new Date(values.dateTo) } : undefined;
    
    const workflow = workflows.find(wf => wf.id === values.requestType);

    let requestToSave: any = {
      id: requestId,
      studentId: currentUser.email, // Use email as the consistent ID
      studentName: currentUser.name,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      attachmentUrl: values.attachment,
      attachmentName: newAttachmentName,
      dates: dates,
      ...values,
      requestText: values.requestType === 'bonafide' ? values.bonafideRequestBody : values.requestText,
      workflow: workflow ? workflow.steps.map(step => ({ role: step, status: 'Not Started' })) : [],
      workflowHistory: [],
    };
    
    saveRequest(requestToSave);

    toast({
      title: "Request Submitted!",
      description: `Your request (${requestId}) has been successfully submitted for approval.`,
      variant: "default",
    });
    
    router.push(`/requests`);

    form.reset();
    setAiResponse(null);
    setAttachmentName("");
    setIsSubmitting(false);
  }

  const FormSubmitButton = () => (
    <AlertDialog>
        <AlertDialogTrigger asChild>
        <Button type="button" disabled={isSubmitting}>Submit Request</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
        <AlertDialogHeader>
            <AlertDialogTitle>Confirm Submission</AlertDialogTitle>
            <AlertDialogDescription>
            Are you sure you want to submit this request? Once submitted, it will be sent for approval.
            </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={form.handleSubmit(onSubmit)} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Yes, Submit Request
            </AlertDialogAction>
        </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
  );
  
  const UserDetailsDisplay = () => {
      if (!currentUser) return null;
      return (
        <Card className="bg-muted/50">
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Requester Information
                </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <p><strong>Name:</strong> {currentUser.name}</p>
                <p><strong>Email:</strong> {currentUser.email}</p>
                 {studentProfile && studentProfile.current && (
                    <>
                        <p><strong>Reg. No:</strong> {studentProfile.current.regNo}</p>
                        <p><strong>Faculty Advisor:</strong> {facultyAdvisor?.current?.name || 'Not Assigned'}</p>
                        <p><strong>Phone:</strong> {studentProfile.current.phone}</p>
                    </>
                 )}
            </CardContent>
        </Card>
      );
  }

  const CommonRequestFields = ({ children }: { children: React.ReactNode }) => (
    <div className="space-y-8">
        <UserDetailsDisplay />
         <FormField
            control={form.control}
            name="reason"
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Reason</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Family event, Personal vacation, Medical Checkup" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
        <div className="grid md:grid-cols-2 gap-8">
            <FormField
            control={form.control}
            name="dateFrom"
            render={({ field }) => (
                <FormItem>
                <FormLabel>From</FormLabel>
                <FormControl>
                    <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="dateTo"
            render={({ field }) => (
                <FormItem>
                <FormLabel>To</FormLabel>
                <FormControl>
                    <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>
        
        {children}

        <FormField
          control={form.control}
          name="attachment"
          render={() => (
            <FormItem>
              <FormLabel>Attachment (Optional)</FormLabel>
              <FormControl>
                  <label className="relative flex items-center gap-2 cursor-pointer h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                      <Upload className="h-4 w-4 text-muted-foreground" />
                      <span className={attachmentName ? "text-foreground" : "text-muted-foreground"}>
                        {attachmentName || "Choose a file"}
                      </span>
                      <Input 
                        type="file" 
                        accept="*" 
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                  </label>
              </FormControl>
              <FormDescription>
                Upload any relevant document (PDF, image, Word, etc.).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormSubmitButton />
    </div>
  );

  const LeaveRequestForm = () => (
    <CommonRequestFields>
         <FormField
            control={form.control}
            name="requestText"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Request Body (Optional)</FormLabel>
                <FormControl>
                    <Textarea
                    placeholder="Provide any additional details..."
                    className="min-h-[100px]"
                    {...field}
                    />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
    </CommonRequestFields>
  )

  const MedicalRequestForm = () => (
    <CommonRequestFields>
        <FormDescription>
            <span className="font-bold block">Required Document Information:</span>
            <span>Please ensure uploaded documents (prescriptions, discharge summaries) clearly mention the required student/faculty details as listed above.</span>
        </FormDescription>
    </CommonRequestFields>
  )
  
  const BonafideCertificateForm = () => (
      <div className="space-y-8">
        <UserDetailsDisplay />
        <FormField
            control={form.control}
            name="purpose"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Purpose of Certificate</FormLabel>
                 <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select the purpose" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Loan">Education Loan</SelectItem>
                    <SelectItem value="Passport">Passport Application</SelectItem>
                    <SelectItem value="Visa">Visa Application</SelectItem>
                    <SelectItem value="Travel">Travel Concession</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
           <div className="grid md:grid-cols-2 gap-8">
              <FormField
                control={form.control}
                name="parentName"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Parent/Guardian Name</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g., John Doe Sr." {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
              <FormField
                control={form.control}
                name="parentRelation"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Relationship</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                <SelectValue placeholder="Select relationship" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="S/o">Son of (S/o)</SelectItem>
                                <SelectItem value="D/o">Daughter of (D/o)</SelectItem>
                                <SelectItem value="M/o">Mother of (M/o)</SelectItem>
                                <SelectItem value="G/o">Guardian of (G/o)</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )}
            />
           </div>
         <FormField
            control={form.control}
            name="bonafideRequestBody"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Additional Details (if purpose is 'Other')</FormLabel>
                <FormControl>
                    <Textarea
                    placeholder="Provide any additional details for the certificate..."
                    className="min-h-[100px]"
                    {...field}
                    />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormSubmitButton />
    </div>
  )

  const OnDutyRequestForm = () => (
     <CommonRequestFields>
        <div className="space-y-8">
            <FormField
                control={form.control}
                name="eventName"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Name of the Event</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g., Tech Fest 2024" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="eventPlace"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Place of the Event</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g., University Auditorium" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
             <FormDescription>
                <span className="font-bold block">Required Document Information:</span>
                 <span>Please ensure the event attachment clearly mentions the required student/faculty details as listed above.</span>
            </FormDescription>
        </div>
    </CommonRequestFields>
  )

    const GeneralRequestForm = () => (
    <>
      <UserDetailsDisplay />
      <FormField
          control={form.control}
          name="requestText"
          render={({ field }) => (
              <FormItem>
              <FormLabel>Request Body</FormLabel>
              <FormControl>
                  <Textarea
                  placeholder="Please describe your request in detail here..."
                  className="min-h-[150px]"
                  {...field}
                  />
              </FormControl>
              <FormMessage />
              </FormItem>
          )}
        />
        <div className="flex flex-col sm:flex-row gap-4">
            <Button type="button" onClick={onProofread} disabled={isProofreading || !requestType} variant="outline">
                {isProofreading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                )}
                Proofread with AI
            </Button>
            <FormSubmitButton />
        </div>
    </>
  );


  return (
    <Form {...form}>
      <form onSubmit={(e) => e.preventDefault()} className="space-y-8">
        <div className="grid md:grid-cols-2 gap-8">
          <FormField
            control={form.control}
            name="requestType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Request Type</FormLabel>
                <Select onValueChange={(value) => {
                    field.onChange(value);
                    form.reset({
                        requestType: value,
                        // Reset all other fields to default
                        requestText: "",
                        reason: "",
                        dateFrom: "",
                        dateTo: "",
                        attachment: null,
                        eventName: "",
                        eventPlace: "",
                        purpose: "",
                        parentName: "",
                        parentRelation: "S/o",
                        bonafideRequestBody: "",
                    });
                    setAttachmentName("");
                    setAiResponse(null);
                }} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a request type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="leave">Leave Request</SelectItem>
                    <SelectItem value="medical">Medical Claim</SelectItem>
                    <SelectItem value="on-duty">On-Duty Claim</SelectItem>
                    <SelectItem value="bonafide">Bonafide Certificate</SelectItem>
                    <SelectItem value="other">Other Request</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
           {currentWorkflow && (
            <Card className="col-span-1">
                <CardHeader className="p-4">
                     <CardTitle className="text-sm font-semibold flex items-center gap-2">
                        <GitBranch className="h-5 w-5" />
                        Approval Workflow
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 text-sm text-muted-foreground">
                    Your request will be routed for approval to: <span className="font-medium text-foreground">{currentWorkflow.steps.join(' → ')}</span>
                </CardContent>
            </Card>
          )}
        </div>
        
        {requestType === 'leave' && <LeaveRequestForm />}
        {requestType === 'medical' && <MedicalRequestForm />}
        {requestType === 'on-duty' && <OnDutyRequestForm />}
        {requestType === 'bonafide' && <BonafideCertificateForm />}
        {requestType && ['other'].includes(requestType) && <GeneralRequestForm />}

        {isProofreading && (
            <div className="flex items-center justify-center rounded-lg border border-dashed p-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        )}

        {aiResponse && (
          <Card className="bg-background/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <Wand2 className="text-primary" /> AI Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Proofread Version</h4>
                <div className="p-4 border rounded-md bg-white dark:bg-muted/50 max-h-48 overflow-y-auto">
                    <p className="text-sm">{aiResponse.proofreadText}</p>
                </div>
                <Button variant="link" onClick={applySuggestion} className="px-0">Apply this version</Button>
              </div>
              <Separator />
              <div>
                <h4 className="font-semibold mb-2">Suggestions & Compliance</h4>
                <ul className="space-y-2 text-sm">
                    {aiResponse.suggestions.map((suggestion, index) => (
                        <li key={index} className="flex items-start gap-2">
                            <Check className="h-4 w-4 mt-1 text-green-500 flex-shrink-0" />
                            <span>{suggestion}</span>
                        </li>
                    ))}
                    <li className="flex items-start gap-2">
                        {aiResponse.policyCompliance ? (
                            <Check className="h-4 w-4 mt-1 text-green-500 flex-shrink-0" />
                        ) : (
                            <AlertTriangle className="h-4 w-4 mt-1 text-yellow-500 flex-shrink-0" />
                        )}
                        <span>
                            <strong>Policy Compliance:</strong> {aiResponse.complianceExplanation || (aiResponse.policyCompliance ? 'Complies with policy.' : 'Does not comply with policy.')}
                        </span>
                    </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        )}
      </form>
    </Form>
  );
}

