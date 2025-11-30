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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Calendar, 
  Search,
  Download,
  TrendingUp,
  TrendingDown,
  Clock,
  BookOpen,
  User,
  Filter
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { 
  getStudentByEmail,
  getRegistrationsByStudent,
  getAllCourses,
  calculateAttendanceSummary,
  updateAttendanceSummary
} from "@/lib/storage";
import type { Student, CourseRegistration, Course, AttendanceSummary } from "@/lib/data";

export default function MyAttendancePage() {
  const [student, setStudent] = useState<Student | null>(null);
  const [registeredCourses, setRegisteredCourses] = useState<CourseRegistration[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [attendanceSummaries, setAttendanceSummaries] = useState<AttendanceSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCourse, setFilterCourse] = useState("all");
  const [sortBy, setSortBy] = useState<"courseName" | "attendancePercentage" | "classesConducted">("courseName");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const { toast } = useToast();

  useEffect(() => {
    const studentEmail = localStorage.getItem("userEmail");
    if (!studentEmail) {
      setIsLoading(false);
      return;
    }

    const studentData = getStudentByEmail(studentEmail);
    if (!studentData) {
      setIsLoading(false);
      return;
    }

    setStudent(studentData);
    const registrations = getRegistrationsByStudent(studentEmail);
    setRegisteredCourses(registrations);
    setCourses(getAllCourses());

    // Calculate attendance summaries for each registered course
    const summaries: AttendanceSummary[] = [];
    registrations.forEach(registration => {
      try {
        const summary = calculateAttendanceSummary(studentEmail, registration.courseId);
        summaries.push(summary);
        updateAttendanceSummary(studentEmail, registration.courseId);
      } catch (error) {
        console.error(`Error calculating attendance for course ${registration.courseId}:`, error);
      }
    });
    setAttendanceSummaries(summaries);
    setIsLoading(false);
  }, []);

  const getCourseDetails = (courseId: string): Course | null => {
    return courses.find(c => c.id === courseId) || null;
  };

  const filteredSummaries = attendanceSummaries.filter(summary => {
    const course = getCourseDetails(summary.courseId);
    const matchesSearch = summary.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         summary.courseCode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = !filterCourse || filterCourse === "all" || summary.courseId === filterCourse;
    
    return matchesSearch && matchesCourse;
  });

  const sortedSummaries = [...filteredSummaries].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case "courseName":
        comparison = a.courseName.localeCompare(b.courseName);
        break;
      case "attendancePercentage":
        comparison = a.attendancePercentage - b.attendancePercentage;
        break;
      case "classesConducted":
        comparison = a.classesConducted - b.classesConducted;
        break;
    }
    
    return sortOrder === "asc" ? comparison : -comparison;
  });

  const getAttendanceStatus = (percentage: number) => {
    if (percentage >= 75) return { status: "Good", color: "bg-green-100 text-green-800" };
    if (percentage >= 60) return { status: "Average", color: "bg-yellow-100 text-yellow-800" };
    return { status: "Poor", color: "bg-red-100 text-red-800" };
  };

  const exportAttendanceReport = () => {
    const csvContent = [
      ['S.No', 'Course ID', 'Course Name', 'Classes Conducted', 'Classes Attended', 'On Duty', 'Medical Leave', 'Restricted Holiday', 'Extra Class', 'Personal Leave', 'Attendance Percentage'],
      ...sortedSummaries.map((summary, index) => [
        index + 1,
        summary.courseCode,
        summary.courseName,
        summary.classesConducted,
        summary.classesAttended,
        summary.leaveTypes['On Duty'],
        summary.leaveTypes['Medical Leave'],
        summary.leaveTypes['Restricted Holiday'],
        summary.leaveTypes['Extra Class'],
        summary.leaveTypes['Personal Leave'],
        `${summary.attendancePercentage}%`
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my_attendance_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Report Exported",
      description: "Your attendance report has been downloaded successfully.",
    });
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading attendance data...</div>;
  }

  if (!student) {
    return <div className="flex items-center justify-center h-64">Student not found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold font-headline">My Attendance</h1>
          <p className="text-muted-foreground">
            View your attendance summary for all registered courses.
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={exportAttendanceReport} variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Attendance Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendanceSummaries.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Attendance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {attendanceSummaries.length > 0 
                ? `${Math.round(attendanceSummaries.reduce((sum, s) => sum + s.attendancePercentage, 0) / attendanceSummaries.length)}%`
                : '0%'
              }
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Good Attendance</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {attendanceSummaries.filter(s => s.attendancePercentage >= 75).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Poor Attendance</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {attendanceSummaries.filter(s => s.attendancePercentage < 60).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardHeader>
          <CardTitle>Search and Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="search">Search Courses</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by course name or code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="course">Filter by Course</Label>
              <Select value={filterCourse} onValueChange={setFilterCourse}>
                <SelectTrigger>
                  <SelectValue placeholder="All courses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All courses</SelectItem>
                  {attendanceSummaries.map((summary) => (
                    <SelectItem key={summary.courseId} value={summary.courseId}>
                      {summary.courseCode} - {summary.courseName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="sortBy">Sort by</Label>
              <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="courseName">Course Name</SelectItem>
                  <SelectItem value="attendancePercentage">Attendance %</SelectItem>
                  <SelectItem value="classesConducted">Classes Conducted</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="sortOrder">Order</Label>
              <Select value={sortOrder} onValueChange={(value: any) => setSortOrder(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asc">Ascending</SelectItem>
                  <SelectItem value="desc">Descending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Table */}
      <Card>
        <CardHeader>
          <CardTitle>Course-wise Attendance ({sortedSummaries.length})</CardTitle>
          <CardDescription>Detailed attendance summary for all your registered courses.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>S.No</TableHead>
                <TableHead>Course ID</TableHead>
                <TableHead>Course Name</TableHead>
                <TableHead>Classes Conducted</TableHead>
                <TableHead>Classes Attended</TableHead>
                <TableHead>Leave Types</TableHead>
                <TableHead>Attendance %</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedSummaries.map((summary, index) => {
                const status = getAttendanceStatus(summary.attendancePercentage);
                return (
                  <TableRow key={summary.courseId}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{summary.courseCode}</TableCell>
                    <TableCell>{summary.courseName}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        {summary.classesConducted}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4 text-muted-foreground" />
                        {summary.classesAttended}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span>On Duty:</span>
                          <span className="font-medium">{summary.leaveTypes['On Duty']}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Medical:</span>
                          <span className="font-medium">{summary.leaveTypes['Medical Leave']}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Restricted:</span>
                          <span className="font-medium">{summary.leaveTypes['Restricted Holiday']}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Extra Class:</span>
                          <span className="font-medium">{summary.leaveTypes['Extra Class']}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Personal:</span>
                          <span className="font-medium">{summary.leaveTypes['Personal Leave']}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="text-lg font-semibold">
                          {summary.attendancePercentage}%
                        </div>
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              summary.attendancePercentage >= 75 ? 'bg-green-500' :
                              summary.attendancePercentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${Math.min(summary.attendancePercentage, 100)}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={status.color}>
                        {status.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
              {sortedSummaries.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    No attendance records found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
