"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Calendar, 
  Clock, 
  Users, 
  QrCode, 
  Download, 
  Upload,
  CheckCircle,
  XCircle,
  AlertCircle,
  UserCheck,
  UserX,
  Timer
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { 
  getAllStudents, 
  getFacultyMappings, 
  getStaffByEmail,
  saveAttendanceRecord,
  saveAttendanceSession,
  getAttendanceRecordsByFaculty,
  getAttendanceSessionsByFaculty,
  getActiveAttendanceSession,
  generateQRCode,
  getCoursesByFaculty,
  getRegistrationsByFaculty
} from "@/lib/storage";
import type { Student, Staff, AttendanceRecord, AttendanceSession, Course } from "@/lib/data";

interface StudentAttendance extends Student {
  isPresent: boolean;
  status: 'Present' | 'Absent' | 'Late';
  remarks?: string;
}

export default function AttendancePage() {
  const [students, setStudents] = useState<StudentAttendance[]>([]);
  const [faculty, setFaculty] = useState<Staff | null>(null);
  const [facultyCourses, setFacultyCourses] = useState<Course[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedLeaveType, setSelectedLeaveType] = useState<string>("none");
  const [isLoading, setIsLoading] = useState(true);
  const [activeSession, setActiveSession] = useState<AttendanceSession | null>(null);
  const [qrCode, setQrCode] = useState("");
  const [showQRDialog, setShowQRDialog] = useState(false);
  const [showManualDialog, setShowManualDialog] = useState(false);
  const [showServerDialog, setShowServerDialog] = useState(false);
  const [showVoluntaryDialog, setShowVoluntaryDialog] = useState(false);
  const { toast } = useToast();

  const subjects = [
    "Data Structures",
    "Algorithms",
    "Database Management",
    "Computer Networks",
    "Operating Systems",
    "Software Engineering",
    "Machine Learning",
    "Web Development",
    "Mobile App Development",
    "Cybersecurity"
  ];

  useEffect(() => {
    const facultyEmail = localStorage.getItem("userEmail");
    if (!facultyEmail) {
      setIsLoading(false);
      return;
    }

    const facultyData = getStaffByEmail(facultyEmail);
    setFaculty(facultyData);

    // Check if faculty is properly mapped to any student groups
    const mappings = getFacultyMappings();
    const allStudents = getAllStudents();
    const myStudentGroups = new Set<string>();

    Object.entries(mappings).forEach(([groupKey, mapping]) => {
      if (mapping.facultyId === facultyEmail) {
        myStudentGroups.add(groupKey);
      }
    });

    // Get students from both mapped groups and course registrations
    const mappedStudents = allStudents.filter(student => {
      if (!student.current) return false;
      const groupKey = `${student.current.department.toUpperCase()}-${student.current.batch}-${student.current.section}`;
      return myStudentGroups.has(groupKey);
    });

    // Get students registered for courses taught by this faculty
    const courses = getCoursesByFaculty(facultyEmail);
    setFacultyCourses(courses);
    const courseRegistrations = getRegistrationsByFaculty(facultyEmail);
    const courseStudentEmails = new Set(courseRegistrations.map(reg => reg.studentId));
    const courseStudents = allStudents.filter(student => courseStudentEmails.has(student.email));

    // Combine both sets of students (remove duplicates)
    const allStudentEmails = new Set([
      ...mappedStudents.map(s => s.email),
      ...courseStudents.map(s => s.email)
    ]);
    
    const myStudents = allStudents.filter(student => allStudentEmails.has(student.email));

    const studentsWithAttendance: StudentAttendance[] = myStudents.map(student => ({
      ...student,
      isPresent: false,
      status: 'Absent' as const,
    }));

    setStudents(studentsWithAttendance);

    // Check for active session
    const currentActiveSession = getActiveAttendanceSession(facultyEmail);
    setActiveSession(currentActiveSession);

    setIsLoading(false);
  }, []);

  // Auto-refresh every 30 seconds to keep data real-time
  useEffect(() => {
    const interval = setInterval(() => {
      console.log('Auto-refreshing attendance data...');
      const facultyEmail = localStorage.getItem("userEmail");
      if (facultyEmail) {
        const allStudents = getAllStudents();
        const allMappings = getFacultyMappings();
        const facultyStaff = getStaffByEmail(facultyEmail);
        
        if (!facultyStaff?.current) return;

        // Get students from faculty mappings
        const myStudentGroups = new Set<string>();
        Object.entries(allMappings).forEach(([groupKey, mapping]) => {
          if (mapping.facultyId === facultyEmail) {
            myStudentGroups.add(groupKey);
          }
        });

        // Get students from both mapped groups and course registrations
        const mappedStudents = allStudents.filter(student => {
          if (!student.current) return false;
          const groupKey = `${student.current.department.toUpperCase()}-${student.current.batch}-${student.current.section}`;
          return myStudentGroups.has(groupKey);
        });

        // Get students registered for courses taught by this faculty
        const courses = getCoursesByFaculty(facultyEmail);
        setFacultyCourses(courses);
        const courseRegistrations = getRegistrationsByFaculty(facultyEmail);
        const courseStudentEmails = new Set(courseRegistrations.map(reg => reg.studentId));
        const courseStudents = allStudents.filter(student => courseStudentEmails.has(student.email));

        // Combine both sets of students (remove duplicates)
        const allStudentEmails = new Set([
          ...mappedStudents.map(s => s.email),
          ...courseStudents.map(s => s.email)
        ]);
        
        const myStudents = allStudents.filter(student => allStudentEmails.has(student.email));

        const studentsWithAttendance: StudentAttendance[] = myStudents.map(student => ({
          ...student,
          isPresent: false,
          status: 'Absent' as const,
        }));

        setStudents(studentsWithAttendance);

        // Check for active session
        const currentActiveSession = getActiveAttendanceSession(facultyEmail);
        setActiveSession(currentActiveSession);
      }
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, []);

  const handleManualAttendance = () => {
    setShowManualDialog(true);
  };

  const handleServerAttendance = () => {
    setShowServerDialog(true);
  };

  const handleQRAttendance = () => {
    if (!selectedSubject) {
      toast({
        title: "Error",
        description: "Please select a subject first.",
        variant: "destructive",
      });
      return;
    }

    const sessionId = `QR_${Date.now()}`;
    const qrCodeData = generateQRCode(sessionId);
    setQrCode(qrCodeData);

    const newSession: AttendanceSession = {
      id: sessionId,
      facultyId: faculty?.email || '',
      subject: selectedSubject,
      date: selectedDate,
      startTime: new Date().toISOString(),
      qrCode: qrCodeData,
      isActive: true,
      totalStudents: students.length,
      presentCount: 0,
      absentCount: students.length,
      lateCount: 0,
    };

    saveAttendanceSession(newSession);
    setActiveSession(newSession);
    setShowQRDialog(true);

    toast({
      title: "QR Code Generated",
      description: "Students can now scan the QR code to mark attendance.",
    });
  };

  const handleVoluntaryAttendance = () => {
    setShowVoluntaryDialog(true);
  };

  const markAttendance = (studentEmail: string, status: 'Present' | 'Absent' | 'Late', remarks?: string) => {
    if (!selectedSubject || !faculty) return;

    const student = students.find(s => s.email === studentEmail);
    if (!student) return;

    // Find the course for this subject
    const course = facultyCourses.find(c => c.courseName === selectedSubject);
    
    const attendanceRecord: AttendanceRecord = {
      id: `ATT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      studentId: studentEmail,
      studentName: student.current?.username || 'Unknown',
      studentRegNo: student.current?.regNo || 'Unknown',
      courseId: course?.id || '',
      courseCode: course?.courseCode || '',
      courseName: course?.courseName || selectedSubject,
      subject: selectedSubject,
      date: selectedDate,
      status,
      leaveType: status === 'Absent' ? (selectedLeaveType === 'none' ? 'Personal Leave' : selectedLeaveType as any) : undefined,
      markedBy: faculty.email,
      markedAt: new Date().toISOString(),
      method: 'manual',
      remarks,
      isExtraClass: false,
    };

    saveAttendanceRecord(attendanceRecord);

    // Update local state
    setStudents(prev => prev.map(s => 
      s.email === studentEmail 
        ? { ...s, isPresent: status === 'Present', status, remarks }
        : s
    ));

    toast({
      title: "Attendance Marked",
      description: `${student.current?.username} marked as ${status.toLowerCase()}.`,
    });
  };

  const markAllPresent = () => {
    students.forEach(student => {
      if (!student.isPresent) {
        markAttendance(student.email, 'Present');
      }
    });
  };

  const markAllAbsent = () => {
    students.forEach(student => {
      if (student.isPresent) {
        markAttendance(student.email, 'Absent');
      }
    });
  };

  const endSession = () => {
    if (!activeSession) return;

    const updatedSession = {
      ...activeSession,
      isActive: false,
      endTime: new Date().toISOString(),
    };

    saveAttendanceSession(updatedSession);
    setActiveSession(null);
    setShowQRDialog(false);

    toast({
      title: "Session Ended",
      description: "Attendance session has been closed.",
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Present':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'Absent':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'Late':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      default:
        return <UserX className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    switch (status) {
      case 'Present':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'Absent':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'Late':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading attendance data...</div>;
  }

  if (!faculty) {
    return <div className="flex items-center justify-center h-64">Faculty not found.</div>;
  }

  if (students.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold font-headline">Attendance Management</h1>
            <p className="text-muted-foreground">Manage student attendance for your classes.</p>
          </div>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserX className="h-6 w-6 text-orange-600" />
              No Students Assigned
            </CardTitle>
            <CardDescription>
              You are not currently mapped to any student groups for attendance management.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <Users className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Student Groups Assigned</h3>
              <p className="text-muted-foreground mb-4">
                To take attendance, you need to be assigned to student groups by an administrator or developer.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
                <h4 className="font-semibold text-blue-900 mb-2">How to get assigned:</h4>
                <ol className="list-decimal list-inside text-sm text-blue-800 space-y-1">
                  <li>Contact your administrator or developer</li>
                  <li>Ask them to go to Admin → User Management → Faculty Mapping</li>
                  <li>They will assign you to specific student groups (e.g., CSE-A1, IT-B2)</li>
                  <li>Once assigned, you'll be able to take attendance for those groups</li>
                </ol>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold font-headline">Attendance Management</h1>
          <p className="text-muted-foreground">Manage student attendance for your classes.</p>
        </div>
        {activeSession && (
          <div className="flex items-center gap-2 text-sm text-orange-600">
            <Timer className="h-4 w-4" />
            <span>Active Session: {activeSession.subject}</span>
          </div>
        )}
      </div>

      {/* Session Setup */}
      <Card>
        <CardHeader>
          <CardTitle>Session Setup</CardTitle>
          <CardDescription>Configure your attendance session before marking attendance.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="subject">Subject</Label>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map(subject => (
                    <SelectItem key={subject} value={subject}>
                      {subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="leaveType">Leave Type (for absent students)</Label>
              <Select value={selectedLeaveType} onValueChange={setSelectedLeaveType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select leave type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="On Duty">On Duty</SelectItem>
                  <SelectItem value="Medical Leave">Medical Leave</SelectItem>
                  <SelectItem value="Restricted Holiday">Restricted Holiday</SelectItem>
                  <SelectItem value="Extra Class">Extra Class</SelectItem>
                  <SelectItem value="Personal Leave">Personal Leave</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                onClick={handleManualAttendance}
                className="w-full"
                disabled={!selectedSubject}
              >
                <UserCheck className="mr-2 h-4 w-4" />
                Manual Attendance
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={handleManualAttendance}>
          <CardHeader className="text-center">
            <UserCheck className="h-12 w-12 mx-auto text-blue-600 mb-2" />
            <CardTitle className="text-lg">Manual Attendance</CardTitle>
            <CardDescription>Mark attendance manually for each student</CardDescription>
          </CardHeader>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={handleServerAttendance}>
          <CardHeader className="text-center">
            <Download className="h-12 w-12 mx-auto text-green-600 mb-2" />
            <CardTitle className="text-lg">Fetch from Server</CardTitle>
            <CardDescription>Import attendance data from external server</CardDescription>
          </CardHeader>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={handleQRAttendance}>
          <CardHeader className="text-center">
            <QrCode className="h-12 w-12 mx-auto text-purple-600 mb-2" />
            <CardTitle className="text-lg">QR Code Attendance</CardTitle>
            <CardDescription>Generate QR code for students to scan</CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Student List */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Students ({students.length})</CardTitle>
              <CardDescription>Your assigned students for attendance marking</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={markAllPresent}>
                Mark All Present
              </Button>
              <Button variant="outline" size="sm" onClick={markAllAbsent}>
                Mark All Absent
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Registration No.</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.email}>
                  <TableCell className="font-medium">
                    {student.current?.username || 'Unknown'}
                  </TableCell>
                  <TableCell>{student.current?.regNo || 'Unknown'}</TableCell>
                  <TableCell>{student.current?.department || 'Unknown'}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(student.status)}
                      <span className={getStatusBadge(student.status)}>
                        {student.status}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markAttendance(student.email, 'Present')}
                        disabled={student.isPresent}
                      >
                        Present
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markAttendance(student.email, 'Absent')}
                        disabled={!student.isPresent}
                      >
                        Absent
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markAttendance(student.email, 'Late')}
                      >
                        Late
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Manual Attendance Dialog */}
      <Dialog open={showManualDialog} onOpenChange={setShowManualDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Manual Attendance</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              You can mark attendance for each student individually. Use the table above to mark students as Present, Absent, or Late.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowManualDialog(false)}>
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Server Attendance Dialog */}
      <Dialog open={showServerDialog} onOpenChange={setShowServerDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Fetch from Server</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              This feature would connect to an external server to fetch attendance data. 
              In a real implementation, this would integrate with your institution's attendance system.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowServerDialog(false)}>
                Close
              </Button>
              <Button onClick={() => {
                toast({
                  title: "Feature Coming Soon",
                  description: "Server integration will be available in future updates.",
                });
                setShowServerDialog(false);
              }}>
                Connect to Server
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* QR Code Dialog */}
      <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code Attendance</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-center">
              <div className="bg-gray-100 p-8 rounded-lg mb-4">
                <QrCode className="h-32 w-32 mx-auto text-gray-600" />
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                Students should scan this QR code to mark their attendance.
              </p>
              <p className="text-xs text-muted-foreground">
                Code: {qrCode}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={endSession}>
                End Session
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Voluntary Attendance Dialog */}
      <Dialog open={showVoluntaryDialog} onOpenChange={setShowVoluntaryDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Student Voluntary Attendance</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              This feature allows students to voluntarily mark their own attendance. 
              Students can access this through their student portal.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowVoluntaryDialog(false)}>
                Close
              </Button>
              <Button onClick={() => {
                toast({
                  title: "Feature Available",
                  description: "Students can mark voluntary attendance through their portal.",
                });
                setShowVoluntaryDialog(false);
              }}>
                Enable for Students
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
