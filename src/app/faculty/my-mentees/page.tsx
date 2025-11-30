
"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getFacultyMappings, getAllStudents, getAllRequests, saveNotification, saveNotifications, getStaffByEmail, getAllGrievances, getStudentsForFacultyAdvisor } from "@/lib/storage";
import type { Staff, Student, UserRequest, GrievanceSubmission, StudentProfile } from "@/lib/data";
import { getStatusClass } from "@/lib/data";
import { ChevronRight, MessageSquare, Send, User, Users } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";

interface Mentee extends StudentProfile {
    requests: UserRequest[];
    grievances: GrievanceSubmission[];
}

function MenteeDetailsDialog({ mentee, onSendMessage }: { mentee: Mentee, onSendMessage: (message: string) => void }) {
    const avatarFallback = mentee.username.split(' ').map(n => n[0]).join('').toUpperCase() || 'S';
    const [message, setMessage] = useState("");
    const { toast } = useToast();

    const handleSend = () => {
        onSendMessage(message);
        toast({ title: "Message Sent", description: `Your message has been sent to ${mentee.username}.` });
        setMessage("");
    }

    return (
         <DialogContent className="max-w-3xl">
            <DialogHeader>
                 <div className="flex items-start gap-4">
                    <Avatar className="h-20 w-20">
                        <AvatarImage src={mentee.photoUrl || `https://placehold.co/80x80.png?text=${avatarFallback}`} data-ai-hint="person portrait" />
                        <AvatarFallback>{avatarFallback}</AvatarFallback>
                    </Avatar>
                    <div className="pt-2">
                        <DialogTitle className="text-2xl">{mentee.username}</DialogTitle>
                        <p className="text-muted-foreground">
                            {mentee.regNo} | {mentee.department.toUpperCase()}-{mentee.section} | Batch {mentee.batch}
                        </p>
                    </div>
                 </div>
            </DialogHeader>
            <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                <Accordion type="multiple" defaultValue={['profile']}>
                    <AccordionItem value="profile">
                        <AccordionTrigger>Full Profile</AccordionTrigger>
                        <AccordionContent>
                            <div className="grid grid-cols-2 gap-4 text-sm p-2">
                                <p><strong>Email:</strong> {mentee.email}</p>
                                <p><strong>Phone:</strong> {mentee.phone}</p>
                                <p><strong>D.O.B:</strong> {new Date(mentee.dob).toLocaleDateString()}</p>
                                <p><strong>Gender:</strong> <span className="capitalize">{mentee.gender}</span></p>
                                <p><strong>Residence:</strong> <span className="capitalize">{mentee.residence}</span></p>
                                <p><strong>Address:</strong> {mentee.address}</p>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="requests">
                        <AccordionTrigger>Service Requests ({mentee.requests.length})</AccordionTrigger>
                        <AccordionContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>ID</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Date</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {mentee.requests.length > 0 ? mentee.requests.map(req => (
                                        <TableRow key={req.id}>
                                            <TableCell>{req.id}</TableCell>
                                            <TableCell>{req.requestType}</TableCell>
                                            <TableCell><Badge variant="outline" className={getStatusClass(req.status)}>{req.status}</Badge></TableCell>
                                            <TableCell>{new Date(req.createdAt).toLocaleDateString()}</TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center">No service requests found.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </AccordionContent>
                    </AccordionItem>
                     <AccordionItem value="grievances">
                        <AccordionTrigger>Grievances ({mentee.grievances.length})</AccordionTrigger>
                        <AccordionContent>
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>ID</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Severity</TableHead>
                                        <TableHead>Status</TableHead>
                                         <TableHead>Date</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {mentee.grievances.length > 0 ? mentee.grievances.map(g => (
                                        <TableRow key={g.id}>
                                            <TableCell>{g.id}</TableCell>
                                            <TableCell>{g.grievanceTypeName}</TableCell>
                                            <TableCell><Badge variant="outline">{g.severity}</Badge></TableCell>
                                            <TableCell><Badge variant="outline" className={getStatusClass(g.status as any)}>{g.status}</Badge></TableCell>
                                            <TableCell>{new Date(g.submittedAt).toLocaleDateString()}</TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center">No grievances found.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>
            <DialogFooter className="border-t pt-4">
                 <div className="w-full space-y-2">
                    <Label htmlFor="message">Send Message</Label>
                    <div className="flex gap-2">
                        <Textarea id="message" placeholder={`Write a message to ${mentee.username}...`} value={message} onChange={(e) => setMessage(e.target.value)} />
                        <DialogClose asChild>
                            <Button onClick={handleSend} disabled={!message.trim()}><Send /></Button>
                        </DialogClose>
                    </div>
                </div>
            </DialogFooter>
         </DialogContent>
    );
}

function MessageAllDialog({ mentees, onSendAll }: { mentees: Mentee[], onSendAll: (message: string) => void }) {
    const [message, setMessage] = useState("");
    const { toast } = useToast();

    const handleSendAll = () => {
        onSendAll(message);
        toast({
            title: "Message Sent",
            description: `Your message has been sent to all ${mentees.length} of your mentees.`
        });
        setMessage("");
    }

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Message All Mentees</DialogTitle>
                <p className="text-muted-foreground">This message will be sent as a notification to all of your {mentees.length} assigned students.</p>
            </DialogHeader>
            <div className="py-4">
                <Textarea 
                    placeholder="Enter your message here..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="min-h-[120px]"
                />
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button onClick={handleSendAll} disabled={!message.trim()}>
                        <Send className="mr-2" />
                        Send to All
                    </Button>
                </DialogClose>
            </DialogFooter>
        </DialogContent>
    )
}

export default function MyMenteesPage() {
    const [mentees, setMentees] = useState<Mentee[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [advisor, setAdvisor] = useState<Staff | null>(null);

    useEffect(() => {
        const loadMentees = () => {
            const facultyEmail = localStorage.getItem("userEmail");
            if (!facultyEmail) {
                setIsLoading(false);
                return;
            }

            const facultyAdvisor = getStaffByEmail(facultyEmail);
            setAdvisor(facultyAdvisor);

            // Use the new function to get students assigned to this faculty advisor
            const myMenteesList = getStudentsForFacultyAdvisor(facultyEmail);
            const allRequests = getAllRequests();
            const allGrievances = getAllGrievances();

            const myMenteesData = myMenteesList.map(student => {
                const studentRequests = allRequests.filter(req => req.studentId === student.email);
                const studentGrievances = allGrievances.filter(g => g.userId === student.email && !g.isAnonymous);
                return { ...student.current, requests: studentRequests, grievances: studentGrievances };
            });

            setMentees(myMenteesData);
            setIsLoading(false);
        };

        loadMentees();
        
        // Listen for faculty mapping changes
        const handleFacultyMappingChange = () => {
            console.log('Faculty mapping changed, refreshing mentees data...');
            loadMentees();
        };
        
        window.addEventListener('facultyMappingChanged', handleFacultyMappingChange);
        
        // Refresh mentees data every 10 seconds to catch updates
        const interval = setInterval(loadMentees, 10000);
        
        return () => {
            clearInterval(interval);
            window.removeEventListener('facultyMappingChanged', handleFacultyMappingChange);
        };
    }, []);

    const handleSendMessage = (menteeEmail: string, message: string) => {
        saveNotification({
            message: message,
            senderName: advisor?.current?.name || 'Faculty Advisor',
            targetUser: menteeEmail,
        });
    };

    const handleSendAll = (message: string) => {
        const notificationsToSend = mentees.map(mentee => ({
            message: message,
            senderName: advisor?.current?.name || 'Faculty Advisor',
            targetUser: mentee.email,
        }));
        saveNotifications(notificationsToSend);
    }

    if (isLoading) {
        return <div>Loading your mentees...</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold font-headline">My Mentees</h1>
                    <p className="text-muted-foreground">A dashboard to monitor your assigned students.</p>
                </div>
                {mentees.length > 0 && (
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button>
                                <MessageSquare className="mr-2" />
                                Message All Mentees
                            </Button>
                        </DialogTrigger>
                        <MessageAllDialog mentees={mentees} onSendAll={handleSendAll} />
                    </Dialog>
                )}
            </div>
            
             <Card>
                <CardHeader>
                    <CardTitle>Assigned Students</CardTitle>
                    <CardDescription>
                        {mentees.length > 0 
                            ? `You have ${mentees.length} students assigned to you. Click on a student to view their details.`
                            : "You are not currently assigned as a faculty advisor to any student group."}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                   {mentees.length > 0 ? (
                    <div className="border rounded-md">
                        {mentees.map(mentee => {
                            const avatarFallback = mentee.username.split(' ').map(n => n[0]).join('').toUpperCase() || 'S';
                            return (
                                <Dialog key={mentee.regNo}>
                                    <DialogTrigger asChild>
                                        <div className="flex items-center p-3 hover:bg-muted/50 cursor-pointer border-b last:border-b-0">
                                            <Avatar className="h-10 w-10 mr-4">
                                                <AvatarImage src={mentee.photoUrl || `https://placehold.co/40x40.png?text=${avatarFallback}`} data-ai-hint="person portrait" />
                                                <AvatarFallback>{avatarFallback}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1">
                                                <p className="font-semibold">{mentee.username}</p>
                                                <p className="text-sm text-muted-foreground">{mentee.regNo}</p>
                                            </div>
                                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                        </div>
                                    </DialogTrigger>
                                    <MenteeDetailsDialog mentee={mentee} onSendMessage={(msg) => handleSendMessage(mentee.email, msg)} />
                                </Dialog>
                            );
                        })}
                    </div>
                   ) : (
                     <div className="p-12 text-center text-muted-foreground">
                        No students assigned.
                    </div>
                   )}
                </CardContent>
            </Card>
        </div>
    );
}
