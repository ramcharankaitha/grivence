"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
    Ticket, 
    Download, 
    Send, 
    Eye, 
    Calendar, 
    Clock,
    Users,
    CheckCircle,
    XCircle,
    AlertCircle,
    Filter,
    Search
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { 
    getAllExamHallTickets, 
    saveExamHallTicket, 
    getAllStudents,
    getAllCourses,
    getRegistrationsByStudent
} from "@/lib/storage";
import type { ExamHallTicket, Student, Course } from "@/lib/data";

export default function HallTicketReleasePage() {
    const [hallTickets, setHallTickets] = useState<ExamHallTicket[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [selectedStudent, setSelectedStudent] = useState<string>("");
    const [selectedCourse, setSelectedCourse] = useState<string>("");
    const [examDate, setExamDate] = useState<string>("");
    const [examTime, setExamTime] = useState<string>("");
    const [venue, setVenue] = useState<string>("");
    const [instructions, setInstructions] = useState<string>("");
    const [isReleased, setIsReleased] = useState<boolean>(false);
    const [filterStatus, setFilterStatus] = useState<string>("all");
    const [searchTerm, setSearchTerm] = useState<string>("");
    const { toast } = useToast();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        const tickets = getAllExamHallTickets();
        const allStudents = getAllStudents();
        const allCourses = getAllCourses();
        
        setHallTickets(tickets);
        setStudents(allStudents);
        setCourses(allCourses);
    };

    const generateHallTicket = () => {
        if (!selectedStudent || !selectedCourse || !examDate || !examTime || !venue) {
            toast({
                title: "Error",
                description: "Please fill in all required fields.",
                variant: "destructive",
            });
            return;
        }

        const student = students.find(s => s.email === selectedStudent);
        const course = courses.find(c => c.courseId === selectedCourse);
        
        if (!student || !course) {
            toast({
                title: "Error",
                description: "Student or course not found.",
                variant: "destructive",
            });
            return;
        }

        const ticketId = `TICKET-${Date.now()}`;
        const newTicket: ExamHallTicket = {
            ticketId,
            studentId: student.email,
            studentName: student.username,
            regNo: student.regNo,
            courseId: course.courseId,
            courseName: course.courseName,
            examDate,
            examTime,
            venue,
            instructions: instructions || "Please bring your student ID and writing materials.",
            isReleased,
            generatedAt: new Date().toISOString(),
            generatedBy: localStorage.getItem("userEmail") || "admin"
        };

        const updatedTickets = [...hallTickets, newTicket];
        setHallTickets(updatedTickets);
        saveExamHallTicket(newTicket);

        // Reset form
        setSelectedStudent("");
        setSelectedCourse("");
        setExamDate("");
        setExamTime("");
        setVenue("");
        setInstructions("");
        setIsReleased(false);

        toast({
            title: "Success",
            description: "Hall ticket generated successfully!",
        });
    };

    const releaseTicket = (ticketId: string) => {
        const updatedTickets = hallTickets.map(ticket => 
            ticket.ticketId === ticketId 
                ? { ...ticket, isReleased: true, releasedAt: new Date().toISOString() }
                : ticket
        );
        setHallTickets(updatedTickets);
        
        const ticket = updatedTickets.find(t => t.ticketId === ticketId);
        if (ticket) {
            saveExamHallTicket(ticket);
        }

        toast({
            title: "Success",
            description: "Hall ticket released successfully!",
        });
    };

    const downloadTicket = (ticket: ExamHallTicket) => {
        const ticketData = `
EXAM HALL TICKET
================

Student Name: ${ticket.studentName}
Registration Number: ${ticket.regNo}
Course: ${ticket.courseName}
Exam Date: ${ticket.examDate}
Exam Time: ${ticket.examTime}
Venue: ${ticket.venue}

Instructions:
${ticket.instructions}

Status: ${ticket.isReleased ? 'RELEASED' : 'PENDING'}

Generated on: ${new Date(ticket.generatedAt).toLocaleString()}
        `;

        const blob = new Blob([ticketData], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `hall-ticket-${ticket.regNo}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const filteredTickets = hallTickets.filter(ticket => {
        const matchesStatus = filterStatus === "all" || 
            (filterStatus === "released" && ticket.isReleased) ||
            (filterStatus === "pending" && !ticket.isReleased);
        
        const matchesSearch = searchTerm === "" || 
            ticket.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ticket.regNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ticket.courseName.toLowerCase().includes(searchTerm.toLowerCase());

        return matchesStatus && matchesSearch;
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Hall Ticket Management</h1>
                    <p className="text-muted-foreground">Generate and release exam hall tickets for students</p>
                </div>
                <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-sm">
                        Total Tickets: {hallTickets.length}
                    </Badge>
                    <Badge variant="outline" className="text-sm">
                        Released: {hallTickets.filter(t => t.isReleased).length}
                    </Badge>
                </div>
            </div>

            {/* Generate New Ticket */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                        <Ticket className="h-5 w-5" />
                        <span>Generate Hall Ticket</span>
                    </CardTitle>
                    <CardDescription>
                        Create a new exam hall ticket for a student
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="student">Student *</Label>
                            <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select student" />
                                </SelectTrigger>
                                <SelectContent>
                                    {students.map((student) => (
                                        <SelectItem key={student.email} value={student.email}>
                                            {student.username} ({student.regNo})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="course">Course *</Label>
                            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select course" />
                                </SelectTrigger>
                                <SelectContent>
                                    {courses.map((course) => (
                                        <SelectItem key={course.courseId} value={course.courseId}>
                                            {course.courseName} ({course.courseCode})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="examDate">Exam Date *</Label>
                            <Input
                                id="examDate"
                                type="date"
                                value={examDate}
                                onChange={(e) => setExamDate(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="examTime">Exam Time *</Label>
                            <Input
                                id="examTime"
                                type="time"
                                value={examTime}
                                onChange={(e) => setExamTime(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="venue">Venue *</Label>
                            <Input
                                id="venue"
                                placeholder="Enter exam venue"
                                value={venue}
                                onChange={(e) => setVenue(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="instructions">Instructions</Label>
                            <Textarea
                                id="instructions"
                                placeholder="Enter exam instructions"
                                value={instructions}
                                onChange={(e) => setInstructions(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        <input
                            type="checkbox"
                            id="isReleased"
                            checked={isReleased}
                            onChange={(e) => setIsReleased(e.target.checked)}
                        />
                        <Label htmlFor="isReleased">Release immediately after generation</Label>
                    </div>

                    <Button onClick={generateHallTicket} className="w-full">
                        <Ticket className="h-4 w-4 mr-2" />
                        Generate Hall Ticket
                    </Button>
                </CardContent>
            </Card>

            {/* Search and Filter */}
            <Card>
                <CardHeader>
                    <CardTitle>Search & Filter</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex space-x-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search by student name, reg no, or course..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <Select value={filterStatus} onValueChange={setFilterStatus}>
                            <SelectTrigger className="w-48">
                                <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Tickets</SelectItem>
                                <SelectItem value="released">Released</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Hall Tickets List */}
            <Card>
                <CardHeader>
                    <CardTitle>Hall Tickets ({filteredTickets.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredTickets.length === 0 ? (
                        <Alert>
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                No hall tickets found. Generate some tickets to get started.
                            </AlertDescription>
                        </Alert>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Student</TableHead>
                                    <TableHead>Course</TableHead>
                                    <TableHead>Exam Date</TableHead>
                                    <TableHead>Venue</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredTickets.map((ticket) => (
                                    <TableRow key={ticket.ticketId}>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">{ticket.studentName}</div>
                                                <div className="text-sm text-muted-foreground">{ticket.regNo}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">{ticket.courseName}</div>
                                                <div className="text-sm text-muted-foreground">{ticket.courseId}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">{ticket.examDate}</div>
                                                <div className="text-sm text-muted-foreground">{ticket.examTime}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>{ticket.venue}</TableCell>
                                        <TableCell>
                                            <Badge variant={ticket.isReleased ? "default" : "secondary"}>
                                                {ticket.isReleased ? (
                                                    <span className="flex items-center">
                                                        <CheckCircle className="h-3 w-3 mr-1" /> Released
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center">
                                                        <Clock className="h-3 w-3 mr-1" /> Pending
                                                    </span>
                                                )}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex space-x-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => downloadTicket(ticket)}
                                                >
                                                    <Download className="h-4 w-4" />
                                                </Button>
                                                {!ticket.isReleased && (
                                                    <Button
                                                        size="sm"
                                                        onClick={() => releaseTicket(ticket.ticketId)}
                                                    >
                                                        <Send className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
