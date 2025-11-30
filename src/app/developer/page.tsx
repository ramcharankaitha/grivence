
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GitBranch, Wrench, Database, Palette, Users, Save, ShieldAlert, CheckSquare, MessageSquare, Info, RefreshCcw, FileText, History, ClipboardList, PlusCircle, Mail, Loader2, CheckCircle, XCircle, Link as LinkIcon, Globe, Monitor, Smartphone, MessageCircle, AlertOctagon, HelpCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import type { LoginHistoryEntry, BrandingSettings, EmailSettings } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { roleDetails } from "@/components/user-nav";
import { WorkflowConfigurator, type Workflow } from "./workflow-configurator";
import { saveNotification, getBranding, saveBranding, getEmailSettings, saveEmailSettings } from "@/lib/storage";
import Link from "next/link";
import { testEmailConnection, TestEmailOutput } from "@/ai/flows/test-email-flow";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import SurveysListPage from "./surveys/page";
import FacultyMappingPage from "./faculty-mapping/page";
import DatabaseViewerPage from "./database/page";
import GrievanceTypesPage from "./grievances/page";
import { FaqManager } from "./faq-manager";


type IncidentStatus = 'reported' | 'resolved' | 'feedback_submitted' | 'appealed';

interface StoredIncident {
  status: IncidentStatus;
  incidentId: string;
  log: LoginHistoryEntry;
  resolvedAt?: string;
  resolvedBy?: string;
}

interface StoredIncidents {
  [key: string]: StoredIncident;
}


function DeveloperConsole() {
  const { toast } = useToast();
  const [branding, setBranding] = useState<BrandingSettings>({ name: "RSJ", footerText: "" });
  const [emailSettings, setEmailSettings] = useState<EmailSettings>(getEmailSettings());
  const [isTestingEmail, setIsTestingEmail] = useState(false);
  const [emailTestResult, setEmailTestResult] = useState<TestEmailOutput | null>(null);
  
  const [incidents, setIncidents] = useState<StoredIncidents>({});
  const [selectedIncident, setSelectedIncident] = useState<StoredIncident | null>(null);
  
  const [isWorkflowDialogOpen, setIsWorkflowDialogOpen] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);
  

  const initialWorkflows: Workflow[] = [
    { id: 'leave', title: "Leave Request Workflow", steps: ['Faculty Advisor', 'Head of Department', 'Admin'], sla: 5 },
    { id: 'medical', title: "Medical Claim Workflow", steps: ['Admin', 'Accounts Department'], sla: 3 },
    { id: 'on-duty', title: "On-Duty Request Workflow", steps: ['Faculty Advisor', 'HOD'], sla: 2 },
    { id: 'bonafide', title: "Bonafide Certificate Workflow", steps: ['Certification Officer'], sla: 7 },
    { id: 'grievance', title: "Grievance Redressal Workflow", steps: ['Faculty Advisor', 'HOD', 'Dean'], sla: 14 },
    { id: 'other', title: "Other Request Workflow", steps: ['Admin'], sla: 7 }
  ];
  const [workflows, setWorkflows] = useState<Workflow[]>(initialWorkflows);

  useEffect(() => {
    setBranding(getBranding());
    setEmailSettings(getEmailSettings());
    const storedIncidents = JSON.parse(localStorage.getItem("reportedIncidents") || "{}");
    setIncidents(storedIncidents);

    const storedWorkflows = JSON.parse(localStorage.getItem("appWorkflows") || "null");
    if (storedWorkflows) {
      setWorkflows(storedWorkflows);
    } else {
      localStorage.setItem("appWorkflows", JSON.stringify(initialWorkflows));
    }
  }, []);

  const handleSaveBranding = () => {
    saveBranding(branding);
    toast({
      title: "Branding Saved",
      description: "The application branding has been updated.",
    });
    // Optional: force a reload to see changes everywhere immediately
    window.location.reload();
  };

  const handleSaveEmailSettings = () => {
    saveEmailSettings(emailSettings);
    toast({
        title: "Email Settings Saved",
        description: "Your new email configuration has been saved.",
    });
  }

  const handleSendTestEmail = async () => {
      setIsTestingEmail(true);
      setEmailTestResult(null);
      const result = await testEmailConnection(emailSettings);
      setEmailTestResult(result);
      setIsTestingEmail(false);
  }

  const handleMarkAsResolved = (logId: string) => {
    const updatedIncidents: StoredIncidents = { ...incidents };
    if (updatedIncidents[logId]) {
      updatedIncidents[logId].status = 'resolved';
      updatedIncidents[logId].resolvedAt = new Date().toISOString();
      const currentUserRole = localStorage.getItem("userRole") as keyof typeof roleDetails;
      const currentUser = roleDetails[currentUserRole];
      updatedIncidents[logId].resolvedBy = currentUser.name;
      
      localStorage.setItem("reportedIncidents", JSON.stringify(updatedIncidents));
      setIncidents(updatedIncidents);
      toast({
          title: "Incident Resolved",
          description: `${updatedIncidents[logId].incidentId} has been marked as resolved. The user will be notified and a report has been generated.`,
      });
      setSelectedIncident(null);
    }
  }

  const handleMessageUser = (incident: StoredIncident) => {
      const reporterDetails = roleDetails[incident.log.userId as keyof typeof roleDetails];
      if (!reporterDetails) {
           toast({
              variant: "destructive",
              title: "Cannot Message User",
              description: `Could not find details for user ID: ${incident.log.userId}`,
          });
          return;
      }
      
      // Save the message as a notification for the user
      saveNotification({
          message: `Please be assured we are looking into the reported activity.`,
          targetUser: reporterDetails.email, // Target the specific user
          senderName: 'Security Team'
      });
      
      // Also save a record of the message for audit (simulated via toast here)
      const messageRecord = {
          incidentId: incident.incidentId,
          from: "developer",
          to: reporterDetails.email,
          message: `A message from the security team regarding incident ${incident.incidentId}: Please be assured we are looking into the reported activity.`,
          timestamp: new Date().toISOString(),
      };
      
      // In a real app, this would be saved to a database. For now, we'll just log it.
      console.log("Message Record Saved:", messageRecord);

      toast({
          title: "Message Sent",
          description: `A notification has been sent to ${reporterDetails.name} (${reporterDetails.email}) and a record has been saved.`,
      });
  }
  
  const handleConfigureWorkflow = (workflow: Workflow) => {
    setSelectedWorkflow(workflow);
    setIsWorkflowDialogOpen(true);
  };

  const handleSaveWorkflow = (updatedWorkflow: Workflow) => {
    const newWorkflows = workflows.map(wf => wf.id === updatedWorkflow.id ? updatedWorkflow : wf);
    setWorkflows(newWorkflows);
    localStorage.setItem("appWorkflows", JSON.stringify(newWorkflows));
    toast({
        title: "Workflow Saved",
        description: `The "${updatedWorkflow.title}" has been updated.`
    });
    setIsWorkflowDialogOpen(false);
  }

  const activeIncidents = Object.values(incidents).filter(inc => inc.status === 'reported' || inc.status === 'appealed');
  const resolvedIncidents = Object.values(incidents).filter(inc => inc.status === 'resolved' || inc.status === 'feedback_submitted');


  return (
    <div className="space-y-6">
       <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-destructive" />
            Security Center
          </CardTitle>
          <CardDescription>Review and manage user-reported security incidents.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <Tabs defaultValue="active">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="active">Active Incidents</TabsTrigger>
                    <TabsTrigger value="history">Case History</TabsTrigger>
                </TabsList>
                <TabsContent value="active" className="mt-4">
                     {activeIncidents.length > 0 ? (
                        <div className="border rounded-lg">
                            {activeIncidents.map(incident => (
                                <div key={incident.incidentId} className="flex items-center justify-between p-4 border-b last:border-b-0">
                                    <div>
                                        <h3 className="font-semibold flex items-center gap-2">
                                            <Badge variant={incident.status === 'appealed' ? 'destructive' : 'default'}>{incident.incidentId}</Badge>
                                            <span>
                                                Reported from IP: <span className="font-mono">{incident.log.ip}</span>
                                            </span>
                                            {incident.status === 'appealed' && (
                                                <Badge variant="outline" className="text-destructive border-destructive flex items-center gap-1">
                                                    <RefreshCcw className="h-3 w-3" /> Appealed
                                                </Badge>
                                            )}
                                        </h3>
                                        <p className="text-sm text-muted-foreground ml-1">
                                            Original activity: "{incident.log.activity}" at {incident.log.time}
                                        </p>
                                    </div>
                                    <Button variant="outline" size="sm" onClick={() => setSelectedIncident(incident)}>
                                        <Info className="mr-2 h-4 w-4" />
                                        Investigate
                                    </Button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground text-center p-4 border rounded-lg">No active security incidents.</p>
                    )}
                </TabsContent>
                <TabsContent value="history" className="mt-4">
                     {resolvedIncidents.length > 0 ? (
                        <Table>
                             <TableHeader>
                                <TableRow>
                                    <TableHead>Incident ID</TableHead>
                                    <TableHead>Reported By</TableHead>
                                    <TableHead>Resolved On</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {resolvedIncidents.map(incident => (
                                    <TableRow key={incident.incidentId}>
                                        <TableCell><Badge variant="secondary">{incident.incidentId}</Badge></TableCell>
                                        <TableCell>{incident.log.userEmail}</TableCell>
                                        <TableCell>{incident.resolvedAt ? new Date(incident.resolvedAt).toLocaleString() : 'N/A'}</TableCell>
                                        <TableCell className="text-right">
                                             <Button variant="outline" size="sm" asChild>
                                                <Link href={`/incidents/${incident.incidentId}`}>
                                                    <FileText className="mr-2 h-4 w-4" />
                                                    View Report
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                     ) : (
                        <p className="text-sm text-muted-foreground text-center p-4 border rounded-lg">No resolved incidents found.</p>
                     )}
                </TabsContent>
            </Tabs>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-6 w-6" />
                Branding &amp; Customization
              </CardTitle>
              <CardDescription>Configure the look and feel of the application.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="universityName">University Name</Label>
                      <Input id="universityName" placeholder="e.g., NetLink University" value={branding.name} onChange={(e) => setBranding({...branding, name: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="headerText">Header Text</Label>
                      <Input id="headerText" placeholder="e.g., Office of the Registrar" value={branding.headerText || ''} onChange={(e) => setBranding({...branding, headerText: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="headerImageUrl">Header Image URL</Label>
                      <Input id="headerImageUrl" placeholder="https://..." value={branding.headerImageUrl || ''} onChange={(e) => setBranding({...branding, headerImageUrl: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="footerText">Footer Text</Label>
                      <Input id="footerText" placeholder="e.g., © 2024 NetLink University. All Rights Reserved." value={branding.footerText || ''} onChange={(e) => setBranding({...branding, footerText: e.target.value})} />
                    </div>
                </div>
                <Button onClick={handleSaveBranding}>
                  <Save className="mr-2 h-4 w-4" />
                  Save Branding Settings
                </Button>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GitBranch className="h-6 w-6" />
                Module &amp; Role Mapping
              </CardTitle>
              <CardDescription>Assign special roles like HOD or Dean to staff members.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                    Role and module permissions are assigned in the <strong>User Management</strong> section. You can edit any user to grant them access to modules like HOD, Dean, etc.
                </p>
                <Button asChild>
                    <Link href="/admin/user-management">
                        <LinkIcon className="mr-2 h-4 w-4" />
                        Manage User Roles
                    </Link>
                </Button>
            </CardContent>
        </Card>
      </div>

       <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-6 w-6" />
            Email &amp; Notification Settings
          </CardTitle>
          <CardDescription>Configure the SMTP settings for sending email alerts.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
             <div className="grid md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                     <Label>Service Type</Label>
                     <Select value={emailSettings.serviceType} onValueChange={(value) => {
                         const newType = value as 'app_password' | 'smtp';
                         setEmailSettings(prev => ({
                             ...prev,
                             serviceType: newType,
                             // Reset fields when switching
                             passcode: newType === 'smtp' ? '' : prev.passcode,
                             smtpServer: newType === 'app_password' ? '' : prev.smtpServer,
                             smtpPort: newType === 'app_password' ? undefined : prev.smtpPort,
                             smtpUsername: newType === 'app_password' ? '' : prev.smtpUsername,
                             smtpPassword: newType === 'app_password' ? '' : prev.smtpPassword,
                         }));
                     }}>
                         <SelectTrigger>
                             <SelectValue placeholder="Select a service type" />
                         </SelectTrigger>
                         <SelectContent>
                            <SelectItem value="app_password">Google / App Passcode</SelectItem>
                            <SelectItem value="smtp">Custom SMTP</SelectItem>
                         </SelectContent>
                     </Select>
                 </div>
                 {emailSettings.serviceType === 'app_password' && (
                     <>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" placeholder="user@gmail.com" value={emailSettings.email || ''} onChange={(e) => setEmailSettings({...emailSettings, email: e.target.value})} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="passcode">App Passcode</Label>
                            <Input id="passcode" type="password" value={emailSettings.passcode || ''} onChange={(e) => setEmailSettings({...emailSettings, passcode: e.target.value})} />
                        </div>
                     </>
                 )}
                  {emailSettings.serviceType === 'smtp' && (
                     <>
                        <div className="space-y-2">
                            <Label htmlFor="smtpServer">SMTP Server</Label>
                            <Input id="smtpServer" placeholder="e.g., smtp.example.com" value={emailSettings.smtpServer || ''} onChange={(e) => setEmailSettings({...emailSettings, smtpServer: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="smtpPort">SMTP Port</Label>
                            <Input id="smtpPort" type="number" placeholder="587" value={emailSettings.smtpPort || ''} onChange={(e) => setEmailSettings({...emailSettings, smtpPort: Number(e.target.value)})} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="smtpUsername">SMTP Username</Label>
                            <Input id="smtpUsername" placeholder="user@example.com" value={emailSettings.smtpUsername || ''} onChange={(e) => setEmailSettings({...emailSettings, smtpUsername: e.target.value})} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="smtpPassword">SMTP Password</Label>
                            <Input id="smtpPassword" type="password" value={emailSettings.smtpPassword || ''} onChange={(e) => setEmailSettings({...emailSettings, smtpPassword: e.target.value})} />
                        </div>
                     </>
                 )}
             </div>

              {emailTestResult && (
                    <Alert variant={emailTestResult.success ? "default" : "destructive"} className={emailTestResult.success ? "border-green-500 bg-green-50 text-green-900" : ""}>
                        {emailTestResult.success ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                        <AlertTitle>{emailTestResult.success ? 'Success' : 'Error'}</AlertTitle>
                        <AlertDescription>
                        {emailTestResult.message}
                        </AlertDescription>
                    </Alert>
                )}

            <div className="flex gap-2">
                 <Button onClick={handleSaveEmailSettings} disabled={isTestingEmail}>
                    <Save className="mr-2 h-4 w-4" />
                    Save Settings
                </Button>
                <Button variant="outline" onClick={handleSendTestEmail} disabled={isTestingEmail}>
                    {isTestingEmail ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <Mail className="mr-2 h-4 w-4" />
                    )}
                    Test Connection
                </Button>
            </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="h-6 w-6" />
            Workflow Management
          </CardTitle>
          <CardDescription>Configure and map the approval workflows and SLAs for different request types.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            {workflows.map(workflow => (
                <div key={workflow.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                    <h3 className="font-semibold">{workflow.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{workflow.steps.join(' → ')}</span>
                        <span className="flex items-center gap-1.5 pl-4 border-l">
                           <History className="h-4 w-4" /> {workflow.sla} Days SLA
                        </span>
                    </div>
                    </div>
                    <Button variant="outline" onClick={() => handleConfigureWorkflow(workflow)}>
                        <Wrench className="mr-2 h-4 w-4" />
                        Configure
                    </Button>
                </div>
            ))}
        </CardContent>
      </Card>

       <Dialog open={!!selectedIncident} onOpenChange={(open) => !open && setSelectedIncident(null)}>
        <DialogContent className="sm:max-w-2xl">
          {selectedIncident && (() => {
            const reporterDetails = roleDetails[selectedIncident.log.userId as keyof typeof roleDetails];
            const log = selectedIncident.log;
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                     <Badge variant="destructive" className="text-base">{selectedIncident.incidentId}</Badge>
                     Incident Details
                      {selectedIncident.status === 'appealed' && (
                        <Badge variant="outline" className="text-destructive border-destructive flex items-center gap-1">
                            <RefreshCcw className="h-3 w-3" /> Appealed
                        </Badge>
                      )}
                  </DialogTitle>
                  <DialogDescription>
                    Review the log details and reporter information before taking action.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                  <Card>
                      <CardHeader>
                          <CardTitle className="text-lg">Log Information</CardTitle>
                      </CardHeader>
                      <CardContent className="text-sm space-y-3">
                           <p className="flex items-center"><strong className="w-24 inline-flex items-center gap-2 shrink-0"><Globe className="h-4 w-4" /> IP Address:</strong> <span className="font-mono">{log.ip}</span></p>
                           <p className="flex items-center"><strong className="w-24 inline-flex items-center gap-2 shrink-0"><Globe className="h-4 w-4" /> Location:</strong> {log.location}</p>
                           <p className="flex items-center"><strong className="w-24 inline-flex items-center gap-2 shrink-0"><Monitor className="h-4 w-4" /> Device:</strong> {log.device}</p>
                           <p className="flex items-center"><strong className="w-24 inline-flex items-center gap-2 shrink-0"><Smartphone className="h-4 w-4" /> Browser:</strong> {log.browser}</p>
                           <p className="flex items-start"><strong className="w-24 inline-flex items-center gap-2 shrink-0 pt-0.5"><MessageCircle className="h-4 w-4" /> Activity:</strong> <span className="flex-1">{log.activity}</span></p>
                      </CardContent>
                  </Card>
                   <Card>
                      <CardHeader>
                          <CardTitle className="text-lg">Reporter Details</CardTitle>
                      </CardHeader>
                      <CardContent className="text-sm space-y-3">
                          {reporterDetails ? (
                            <>
                              <div className="flex items-center gap-3">
                                  <Avatar>
                                      <AvatarImage src={`https://placehold.co/40x40.png?text=${reporterDetails.avatar}`} data-ai-hint="person portrait" />
                                      <AvatarFallback>{reporterDetails.avatar}</AvatarFallback>
                                  </Avatar>
                                  <div>
                                      <p className="font-semibold">{reporterDetails.name}</p>
                                      <p className="text-muted-foreground">{reporterDetails.email}</p>
                                  </div>
                              </div>
                              <p><strong>Phone:</strong> +91 12345 67890</p>
                              <p><strong>Department:</strong> Computer Science</p>
                            </>
                          ) : (
                            <p className="text-muted-foreground">Could not load reporter details.</p>
                          )}
                      </CardContent>
                  </Card>
                </div>
                <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => handleMessageUser(selectedIncident)} disabled={!reporterDetails}>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Message User
                    </Button>
                    <Button variant="secondary" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => handleMarkAsResolved(selectedIncident.log.id)}>
                        <CheckSquare className="mr-2 h-4 w-4" />
                        Mark as Resolved
                    </Button>
                </div>
              </>
            )
          })()}
        </DialogContent>
      </Dialog>

      <Dialog open={isWorkflowDialogOpen} onOpenChange={setIsWorkflowDialogOpen}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Configure {selectedWorkflow?.title}</DialogTitle>
                <DialogDescription>
                    Define the sequence of approvers and the SLA for this workflow.
                </DialogDescription>
            </DialogHeader>
            {selectedWorkflow && (
                <WorkflowConfigurator
                    workflow={selectedWorkflow}
                    onSave={handleSaveWorkflow}
                />
            )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function DeveloperPage() {
    const [isClient, setIsClient] = useState(false);
    const [activeTab, setActiveTab] = useState("console");

    useEffect(() => {
        setIsClient(true);
    }, []);


    if (!isClient) {
        return null;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline">Developer Console</h1>
                <p className="text-muted-foreground">Tools and settings for application development and administration.</p>
            </div>
            <Tabs defaultValue="console" className="w-full" onValueChange={setActiveTab} value={activeTab}>
                <TabsList className="grid w-full grid-cols-6">
                    <TabsTrigger value="console">Console</TabsTrigger>
                    <TabsTrigger value="surveys">Surveys</TabsTrigger>
                    <TabsTrigger value="mapping">Faculty Mapping</TabsTrigger>
                    <TabsTrigger value="grievances">Grievances</TabsTrigger>
                    <TabsTrigger value="faq">FAQ</TabsTrigger>
                    <TabsTrigger value="database">Database</TabsTrigger>
                </TabsList>
                <TabsContent value="console" className="pt-6">
                    <DeveloperConsole />
                </TabsContent>
                <TabsContent value="surveys" className="pt-6">
                    <SurveysListPage />
                </TabsContent>
                <TabsContent value="mapping" className="pt-6">
                    <FacultyMappingPage />
                </TabsContent>
                 <TabsContent value="grievances" className="pt-6">
                    <GrievanceTypesPage />
                </TabsContent>
                <TabsContent value="faq" className="pt-6">
                    <FaqManager />
                </TabsContent>
                <TabsContent value="database" className="pt-6">
                    <DatabaseViewerPage />
                </TabsContent>
            </Tabs>
        </div>
    );
}
