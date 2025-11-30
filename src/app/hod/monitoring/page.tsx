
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
import { getAllStudents, getAllRequests, getUserByEmail } from "@/lib/storage";
import type { Student, UserRequest, GrievanceSubmission, StudentProfile, User } from "@/lib/data";
import { getStatusClass } from "@/lib/data";
import { ChevronRight, User as UserIcon } from "lucide-react";

interface DepartmentStudent extends StudentProfile {
    requests: UserRequest[];
    grievances: GrievanceSubmission[];
}

function StudentDetailsDialog({ student }: { student: DepartmentStudent }) {
    const avatarFallback = student.username.split(' ').map(n => n[0]).join('').toUpperCase() || 'S';

    return (
         <DialogContent className="max-w-3xl">
            <DialogHeader>
                 <div className="flex items-start gap-4">
                    <Avatar className="h-20 w-20">
                        <AvatarImage src={student.photoUrl || `https://placehold.co/80x80.png?text=${avatarFallback}`} data-ai-hint="person portrait" />
                        <AvatarFallback>{avatarFallback}</AvatarFallback>
                    </Avatar>
                    <div className="pt-2">
                        <DialogTitle className="text-2xl">{student.username}</DialogTitle>
                        <p className="text-muted-foreground">
                            {student.regNo} | {student.department.toUpperCase()}-{student.section} | Batch {student.batch}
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
                                <p><strong>Email:</strong> {student.email}</p>
                                <p><strong>Phone:</strong> {student.phone}</p>
                                <p><strong>D.O.B:</strong> {new Date(student.dob).toLocaleDateString()}</p>
                                <p><strong>Gender:</strong> <span className="capitalize">{student.gender}</span></p>
                                <p><strong>Residence:</strong> <span className="capitalize">{student.residence}</span></p>
                                <p><strong>Address:</strong> {student.address}</p>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="requests">
                        <AccordionTrigger>Service Requests ({student.requests.length})</AccordionTrigger>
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
                                    {student.requests.length > 0 ? student.requests.map(req => (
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
                        <AccordionTrigger>Grievances ({student.grievances.length})</AccordionTrigger>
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
                                    {student.grievances.length > 0 ? student.grievances.map(g => (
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
         </DialogContent>
    );
}

export default function HodMonitoringPage() {
  const [departmentStudents, setDepartmentStudents] = useState<DepartmentStudent[]>([]);
  const [hod, setHod] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const userEmail = localStorage.getItem("userEmail");
    if (userEmail) {
        const hodUser = getUserByEmail(userEmail);
        setHod(hodUser);
    }
  }, []);

  useEffect(() => {
    if (!hod || !hod.department) {
      setIsLoading(false);
      return;
    };
    
    const allStudents = getAllStudents();
    const allRequests = getAllRequests();
    const allGrievances: GrievanceSubmission[] = JSON.parse(localStorage.getItem('netlink_grievance_submissions') || '[]');
    
    const studentsInDept = allStudents
      .filter(s => s.current && s.current.department === hod.department);
    
    const studentData = studentsInDept.map(student => {
        const studentRequests = allRequests.filter(req => req.studentId === student.email);
        const studentGrievances = allGrievances.filter(g => g.userId === student.email && !g.isAnonymous);
        return { ...student.current, requests: studentRequests, grievances: studentGrievances };
    });

    setDepartmentStudents(studentData);
    setIsLoading(false);
  }, [hod]);


   if (isLoading) {
        return <div>Loading department data...</div>
    }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Student Monitoring</h1>
        <p className="text-muted-foreground">Detailed overview of all students in the {hod?.department?.toUpperCase()} department.</p>
      </div>
      
      <Card>
          <CardHeader>
              <CardTitle>Department Students</CardTitle>
              <CardDescription>
                  {departmentStudents.length > 0 
                      ? `Found ${departmentStudents.length} students in your department. Click on a student to view their details.`
                      : "There are no students enrolled in your department yet."}
              </CardDescription>
          </CardHeader>
          <CardContent>
              {departmentStudents.length > 0 ? (
              <div className="border rounded-md">
                  {departmentStudents.map(student => {
                      const avatarFallback = student.username.split(' ').map(n => n[0]).join('').toUpperCase() || 'S';
                      return (
                          <Dialog key={student.regNo}>
                              <DialogTrigger asChild>
                                  <div className="flex items-center p-3 hover:bg-muted/50 cursor-pointer border-b last:border-b-0">
                                      <Avatar className="h-10 w-10 mr-4">
                                          <AvatarImage src={student.photoUrl || `https://placehold.co/40x40.png?text=${avatarFallback}`} data-ai-hint="person portrait" />
                                          <AvatarFallback>{avatarFallback}</AvatarFallback>
                                      </Avatar>
                                      <div className="flex-1">
                                          <p className="font-semibold">{student.username}</p>
                                          <p className="text-sm text-muted-foreground">{student.regNo} - Section {student.section}</p>
                                      </div>
                                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                  </div>
                              </DialogTrigger>
                              <StudentDetailsDialog student={student} />
                          </Dialog>
                      );
                  })}
              </div>
              ) : (
                <div className="p-12 text-center text-muted-foreground">
                  No students found in your department.
              </div>
              )}
          </CardContent>
      </Card>
    </div>
  )
}
