

"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Check, X, Filter, Search, Calendar as CalendarIcon, FileText, ZoomIn, ZoomOut, RotateCcw, GitBranch, Phone, Mail, User } from "lucide-react"
import type { ApprovalItem, UserRequest, StudentProfile } from "@/lib/data";
import { getAllRequests, updateRequest, getStudentByEmail, saveNotification } from "@/lib/storage";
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
} from "@/components/ui/alert-dialog"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog"
import { roleDetails } from "@/components/user-nav";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { DateRange } from "react-day-picker";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { getStatusClass } from "@/lib/data";
import Image from "next/image";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { WorkflowStatus } from "@/components/workflow-status";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";


function DocumentViewerModal({ request }: { request: UserRequest }) {
  const [zoomLevel, setZoomLevel] = useState(1);

  if (!request.attachmentUrl) return null;

  const isImage = request.attachmentName?.match(/\.(jpeg|jpg|gif|png)$/) != null;

  return (
    <DialogContent className="max-w-[90vw] w-full h-[90vh] flex flex-col">
        <DialogHeader>
            <DialogTitle>Document Viewer: {request.attachmentName}</DialogTitle>
            <DialogDescription>
                Viewing document for request {request.id}.
            </DialogDescription>
        </DialogHeader>
        <div className="flex items-center justify-center gap-2 py-2 border-b">
            <Button variant="outline" size="sm" onClick={() => setZoomLevel(prev => Math.max(0.2, prev - 0.1))}>
                <ZoomOut className="h-4 w-4 mr-1" />
                Zoom Out
            </Button>
            <Button variant="outline" size="sm" onClick={() => setZoomLevel(1)}>
                 <RotateCcw className="h-4 w-4 mr-1" />
                 Reset
            </Button>
            <Button variant="outline" size="sm" onClick={() => setZoomLevel(prev => prev + 0.1)}>
                 <ZoomIn className="h-4 w-4 mr-1" />
                 Zoom In
            </Button>
        </div>
        <div className="flex-1 overflow-auto bg-muted/50 p-4 rounded-md flex items-center justify-center">
            {isImage ? (
                <div 
                    className="relative transition-transform duration-200 ease-in-out"
                    style={{ 
                        width: '100%', 
                        height: '100%',
                        transform: `scale(${zoomLevel})`,
                        transformOrigin: 'center'
                    }}
                >
                    <Image 
                        src={request.attachmentUrl} 
                        alt={request.attachmentName || 'Attachment'}
                        layout="fill"
                        objectFit="contain"
                    />
                </div>
            ) : (
                <iframe 
                    src={request.attachmentUrl} 
                    className="border-2 bg-white shadow-lg transition-transform duration-200 ease-in-out"
                     style={{
                        width: '100%',
                        height: '100%',
                        transform: `scale(${zoomLevel})`,
                        transformOrigin: 'center',
                    }}
                    title={request.attachmentName} 
                />
            )}
        </div>
    </DialogContent>
  );
}

function RequestDetailsDialog({ request, children }: { request: UserRequest, children: React.ReactNode }) {
    const [student, setStudent] = useState<StudentProfile | null>(null);

    useEffect(() => {
        if(request.studentId) {
            const studentData = getStudentByEmail(request.studentId);
            if (studentData && studentData.current) {
                setStudent(studentData.current);
            }
        }
    }, [request]);

    const avatarFallback = student?.username?.split(' ').map(n => n[0]).join('').toUpperCase() || 'S';

    return (
        <Dialog>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Request Details: {request.id}</DialogTitle>
                    <DialogDescription>
                        A complete overview of the submitted request and its workflow.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid md:grid-cols-3 gap-6 py-4 max-h-[70vh] overflow-y-auto pr-4">
                    <div className="md:col-span-1 space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Requester</CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm space-y-3">
                                {student && (
                                    <>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-12 w-12">
                                                <AvatarImage src={student.photoUrl} alt={student.username} data-ai-hint="person portrait" />
                                                <AvatarFallback>{avatarFallback}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-semibold">{student.username}</p>
                                                <p className="text-muted-foreground">{student.regNo}</p>
                                            </div>
                                        </div>
                                        <p><strong>Batch:</strong> {student.batch}</p>
                                        <p><strong>Dept:</strong> {student.department?.toUpperCase()}-{student.section}</p>
                                        <p className="flex items-center gap-2"><Mail className="h-4 w-4" /> {student.email}</p>
                                        <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> {student.phone}</p>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                         {request.attachmentUrl && (
                             <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Attachment</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button variant="outline" className="w-full">
                                                <FileText className="mr-2" />
                                                View Document
                                            </Button>
                                        </DialogTrigger>
                                        <DocumentViewerModal request={request} />
                                    </Dialog>
                                </CardContent>
                             </Card>
                        )}
                    </div>
                    <div className="md:col-span-2 space-y-4 text-sm">
                        <p><strong>Purpose:</strong> {request.purpose || request.reason || 'N/A'}</p>
                        {request.eventName && <p><strong>Event:</strong> {request.eventName} at {request.eventPlace}</p>}
                        {request.dates && (
                             <p><strong>Dates:</strong> {request.dates?.from ? (
                                request.dates.to ? `${format(new Date(request.dates.from), "LLL dd, y")} - ${format(new Date(request.dates.to), "LLL dd, y")}` : format(new Date(request.dates.from), "LLL dd, y")
                             ) : "N/A"}</p>
                        )}
                        <p><strong>Request Body:</strong></p>
                        <p className="p-2 bg-muted rounded-md text-muted-foreground whitespace-pre-wrap">{request.requestText || "No additional details provided."}</p>
                        
                        <WorkflowStatus request={request} />
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}


export default function ApprovalsPage() {
  const [allRequests, setAllRequests] = useState<ApprovalItem[]>([]);
  const [userRole, setUserRole] = useState<keyof typeof roleDetails | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const { toast } = useToast();

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("Pending"); // Default to Pending
  const [dateFilter, setDateFilter] = useState<DateRange | undefined>(undefined);


  useEffect(() => {
    const role = localStorage.getItem("userRole") as keyof typeof roleDetails;
    setUserRole(role);
    const requests = getAllRequests();
    setAllRequests(requests);
  }, []);

  const filteredRequests = useMemo(() => {
    let results = allRequests;

    if (searchTerm) {
      results = results.filter(req => 
        req.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      results = results.filter(req => req.status === statusFilter);
    }
    
    if (dateFilter?.from) {
        results = results.filter(req => {
            const reqDate = new Date(req.createdAt);
            if (dateFilter.to) {
                return reqDate >= dateFilter.from! && reqDate <= dateFilter.to;
            }
            return reqDate.getTime() >= dateFilter.from.getTime() && reqDate.getTime() < dateFilter.from.getTime() + 86400000;
        });
    }
    return results;
  }, [searchTerm, statusFilter, dateFilter, allRequests]);

  const handleAction = (request: UserRequest, action: 'Approved' | 'Rejected', reason?: string) => {
    const approver = userRole ? roleDetails[userRole] : null;
    if (!approver) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not identify approver.",
      });
      return;
    }
    
    const updatedRequest: UserRequest = {
      ...request,
      status: action,
      approverId: userRole!,
      approverName: approver.name,
      approvalTimestamp: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      signatureId: action === 'Approved' ? `SIG-${request.id}-${Date.now()}` : undefined,
      rejectionReason: action === 'Rejected' ? reason : undefined,
    };

    updateRequest(updatedRequest);
    
    // Send notification to the student
    saveNotification({
      message: `Your request ${request.id} (${request.requestType}) has been ${action.toLowerCase()}.${action === 'Rejected' && reason ? ` Reason: ${reason}` : ''}`,
      targetUser: request.studentId,
      type: action === 'Approved' ? 'request_approved' : 'request_rejected'
    });

    // Refresh the main list and let the filter effect re-apply
    setAllRequests(prev => prev.map(r => r.id === updatedRequest.id ? updatedRequest : r));

    toast({
      title: `Request ${action}`,
      description: `Request ID ${request.id} has been ${action.toLowerCase()}.`,
    });

    if (action === 'Rejected') {
      setRejectionReason(""); // Reset reason after submission
    }
  };
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Approval Management</h1>
        <p className="text-muted-foreground">Review and act on requests, or search the approval history.</p>
      </div>
      <Card>
        <CardHeader>
            <CardTitle>Filter & Search</CardTitle>
            <CardDescription>Use the controls below to search and filter the request history.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                        placeholder="Search by student or ID..." 
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                        <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="Approved">Approved</SelectItem>
                        <SelectItem value="Rejected">Rejected</SelectItem>
                    </SelectContent>
                </Select>
                 <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        className={cn(
                        "w-full justify-start text-left font-normal",
                        !dateFilter && "text-muted-foreground"
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateFilter?.from ? (
                        dateFilter.to ? (
                            <>
                            {format(dateFilter.from, "LLL dd, y")} -{" "}
                            {format(dateFilter.to, "LLL dd, y")}
                            </>
                        ) : (
                            format(dateFilter.from, "LLL dd, y")
                        )
                        ) : (
                        <span>Pick a date range</span>
                        )}
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                        initialFocus
                        mode="range"
                        defaultMonth={dateFilter?.from}
                        selected={dateFilter}
                        onSelect={setDateFilter}
                        numberOfMonths={2}
                    />
                    </PopoverContent>
                </Popover>
            </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Request Queue</CardTitle>
          <CardDescription>
            {filteredRequests.length > 0
              ? `Displaying ${filteredRequests.length} requests matching your criteria.`
              : "No requests match your current filters."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredRequests.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request ID</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Submitted On</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">{request.id}</TableCell>
                    <TableCell>{request.studentName}</TableCell>
                    <TableCell>{request.requestType}</TableCell>
                    <TableCell>{new Date(request.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                        <Badge variant="outline" className={getStatusClass(request.status)}>{request.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                         <RequestDetailsDialog request={request}>
                             <Button variant="outline" size="sm">
                                <FileText className="h-4 w-4 mr-1" />
                                View Details
                            </Button>
                         </RequestDetailsDialog>
                       {request.status === 'Pending' ? (
                        <>
                         <AlertDialog>
                            <AlertDialogTrigger asChild>
                               <Button variant="outline" size="sm" className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200">
                                <Check className="h-4 w-4 mr-1" />
                                Approve
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Confirm Approval</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to approve this request? This action will move it to the next step in the workflow and cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleAction(request, 'Approved')}>Yes, Approve</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm" className="bg-red-50 hover:bg-red-100 text-red-700 border-red-200">
                                <X className="h-4 w-4 mr-1" />
                                Reject
                              </Button>
                            </AlertDialogTrigger>
                             <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Confirm Rejection</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Please provide a reason for rejecting this request. This action cannot be undone.
                                </AlertDialogDescription>
                                <div className="space-y-2 pt-2">
                                  <Label htmlFor="rejectionReason">Reason for Rejection</Label>
                                  <Textarea 
                                    id="rejectionReason"
                                    placeholder="e.g., Missing required documentation."
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                  />
                                </div>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction 
                                  onClick={() => handleAction(request, 'Rejected', rejectionReason)} 
                                  className="bg-destructive text-destructive-foreground"
                                  disabled={!rejectionReason.trim()}
                                >
                                  Yes, Reject
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </>
                       ) : null}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
           ) : (
            <div className="text-center text-muted-foreground py-12">
              <p>No requests found for the selected filters.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
