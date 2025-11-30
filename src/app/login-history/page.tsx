
"use client";

import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  TableHead,
} from "@/components/ui/table"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ShieldCheck, ShieldAlert, AlertCircle, ThumbsUp, ThumbsDown, RefreshCcw, Info, Globe, Monitor, Smartphone } from "lucide-react";
import { getLoginHistory, saveNotification } from "@/lib/storage";
import type { LoginHistoryEntry } from "@/lib/data";
import { Badge } from "@/components/ui/badge";

type IncidentStatus = 'reported' | 'resolved' | 'feedback_submitted' | 'appealed';

interface StoredIncidents {
  [key: string]: {
    status: IncidentStatus;
    incidentId: string;
    log: LoginHistoryEntry;
  }
}

export default function LoginHistoryPage() {
  const { toast } = useToast();
  const [history, setHistory] = useState<LoginHistoryEntry[]>([]);
  const [incidents, setIncidents] = useState<StoredIncidents>({});
  const [isFeedbackDialogOpen, setIsFeedbackDialogOpen] = useState(false);
  const [currentIncidentId, setCurrentIncidentId] = useState<string | null>(null);
  
  useEffect(() => {
    const storedIncidents = JSON.parse(localStorage.getItem("reportedIncidents") || "{}");
    setIncidents(storedIncidents);
    // Fetch real history
    setHistory(getLoginHistory());
  }, []);

  const handleReportClick = (log: LoginHistoryEntry) => {
    const incidentId = `INC-${log.id.split('-')[1]}`;
    const newIncidents: StoredIncidents = {
      ...incidents,
      [log.id]: { status: 'reported', incidentId, log }
    };
    localStorage.setItem("reportedIncidents", JSON.stringify(newIncidents));
    setIncidents(newIncidents);
    toast({
      title: "Log Reported",
      description: `Thank you for informing us. Your report for incident ${incidentId} has been sent to the security team.`,
    });
  };

  const openFeedbackDialog = (logId: string) => {
    setCurrentIncidentId(logId);
    setIsFeedbackDialogOpen(true);
  }

  const handleFeedbackSubmit = (feedback: 'good' | 'bad') => {
    if (currentIncidentId) {
      const updatedIncidents = { ...incidents };
      const incident = updatedIncidents[currentIncidentId];
      
      if (feedback === 'good') {
        incident.status = 'feedback_submitted';
         toast({
            title: "Feedback Submitted",
            description: "Thank you for your feedback. The admin team has been notified."
        });
      } else { // 'bad'
        incident.status = 'appealed';
        
        // Notify developer and faculty advisor
        saveNotification({
            message: `Incident ${incident.incidentId} has been appealed by the user. Please re-investigate.`,
            targetRole: 'developer'
        });
         saveNotification({
            message: `A security incident (${incident.incidentId}) has been appealed by a user and requires acknowledgement.`,
            targetRole: 'faculty'
        });

        toast({
            title: "Incident Appealed",
            description: "Your dissatisfaction has been noted and the incident has been re-opened for further investigation."
        });
      }
      
      const adminFeedback = JSON.parse(localStorage.getItem("adminSecurityFeedback") || "[]");
      adminFeedback.push({
          incidentId: incident.incidentId,
          logId: currentIncidentId,
          feedback,
          timestamp: new Date().toISOString()
      });
      localStorage.setItem("adminSecurityFeedback", JSON.stringify(adminFeedback));
      localStorage.setItem("reportedIncidents", JSON.stringify(updatedIncidents));
      setIncidents(updatedIncidents);
    }
    setIsFeedbackDialogOpen(false);
    setCurrentIncidentId(null);
  }

  const getStatusBadge = (logId: string) => {
      const incident = incidents[logId];
      if (!incident) return null;

      switch(incident.status) {
          case 'reported':
              return <Badge variant="outline">Reported</Badge>;
          case 'resolved':
              return <Badge variant="secondary" className="border-blue-600 bg-blue-50 text-blue-700">Resolved</Badge>;
          case 'appealed':
              return <Badge variant="destructive" className="flex items-center gap-1"><RefreshCcw className="h-3 w-3"/> Appealed</Badge>
          case 'feedback_submitted':
              return <Badge variant="secondary" className="border-green-600 bg-green-50 text-green-700">Feedback Sent</Badge>
          default:
              return null;
      }
  }


  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Login History</h1>
        <p className="text-muted-foreground">Review recent login activity on your account.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>A log of recent actions and login attempts. Click 'Investigate' for more details.</CardDescription>
        </CardHeader>
        <CardContent>
          {history.length > 0 ? (
             <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>IP Address</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                {history.map((entry) => (
                    <TableRow key={entry.id}>
                        <TableCell className="font-mono">{entry.ip}</TableCell>
                        <TableCell>{entry.location}</TableCell>
                        <TableCell>{entry.time}</TableCell>
                        <TableCell>
                            <div className="flex items-center gap-2">
                                {entry.status === 'Success' ? <ShieldCheck className="h-4 w-4 text-green-500" /> : <ShieldAlert className="h-4 w-4 text-red-500" />}
                                <span>{entry.status}</span>
                            </div>
                        </TableCell>
                        <TableCell className="text-right">
                           <Dialog>
                            <DialogTrigger asChild>
                               <Button variant="ghost" size="sm">
                                <Info className="mr-2 h-4 w-4" />
                                Investigate
                               </Button>
                            </DialogTrigger>
                             <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Log Details</DialogTitle>
                                    <DialogDescription>ID: {entry.id}</DialogDescription>
                                </DialogHeader>
                                 <div className="py-4 space-y-3 text-sm">
                                    <p><strong>User:</strong> {entry.userEmail}</p>
                                    <p><strong>Activity:</strong> {entry.activity}</p>
                                    <p><strong>Device:</strong> {entry.device}</p>
                                    <p><strong>Browser:</strong> {entry.browser}</p>
                                    <p><strong>API Endpoint:</strong> <span className="font-mono text-xs bg-muted p-1 rounded-sm">{entry.api}</span></p>
                                     <div className="flex items-center gap-2">
                                        <strong>Incident Status:</strong>
                                        {getStatusBadge(entry.id) || <Badge variant="outline">Not Reported</Badge>}
                                    </div>
                                </div>
                                
                                {incidents[entry.id]?.status === 'resolved' ? (
                                    <Button variant="secondary" size="sm" className="mt-4" onClick={() => openFeedbackDialog(entry.id)}>
                                        Provide Feedback on Resolution
                                    </Button>
                                ) : (
                                    <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="outline" size="sm" className="mt-4" disabled={!!incidents[entry.id] && incidents[entry.id].status !== 'resolved'}>
                                            <AlertCircle className="mr-2 h-4 w-4" />
                                            {incidents[entry.id] ? 'Incident Reported' : 'Report this Log'}
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you sure you want to report this log?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action will flag this log entry as potentially unauthorized and create a security incident ticket. A developer will review the activity.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleReportClick(entry)}>
                                                Yes, Report Log
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                    </AlertDialog>
                                )}
                             </DialogContent>
                           </Dialog>
                        </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
          ) : (
            <p className="text-center py-12 text-muted-foreground">No login history recorded yet.</p>
          )}
        </CardContent>
      </Card>
      
      <Dialog open={isFeedbackDialogOpen} onOpenChange={setIsFeedbackDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Resolution Feedback</DialogTitle>
                <DialogDescription>
                    Please let us know if you were satisfied with the resolution for incident {currentIncidentId && incidents[currentIncidentId]?.incidentId}.
                </DialogDescription>
            </DialogHeader>
            <div className="flex justify-center gap-4 py-4">
                <Button variant="outline" size="lg" onClick={() => handleFeedbackSubmit('good')}>
                    <ThumbsUp className="mr-2 h-5 w-5 text-green-600" />
                    Satisfied
                </Button>
                <Button variant="outline" size="lg" onClick={() => handleFeedbackSubmit('bad')}>
                     <ThumbsDown className="mr-2 h-5 w-5 text-red-600" />
                    Not Satisfied (Appeal)
                </Button>
            </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
