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
  BookOpen, 
  Users, 
  Calendar,
  MapPin,
  Clock,
  GraduationCap,
  Search,
  Plus,
  Minus,
  FileText
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { 
  getAvailableCoursesForStudent,
  getStudentByEmail,
  registerStudentForCourseWithRegulation,
  getRegistrationsByStudent,
  dropCourse,
  getAllStudents,
  getAllCourses
} from "@/lib/storage";
import type { Course, CourseRegistration, Student } from "@/lib/data";

export default function CourseRegistrationPage() {
  const [student, setStudent] = useState<Student | null>(null);
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [registeredCourses, setRegisteredCourses] = useState<CourseRegistration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("all");
  const [filterYear, setFilterYear] = useState("all");
  const [regulation, setRegulation] = useState("R22");
  const { toast } = useToast();

  // Dynamic data will be loaded from real sources
  const [departments, setDepartments] = useState<string[]>([]);
  const [years, setYears] = useState<number[]>([]);
  const regulations = ['R18', 'R19', 'R20', 'R21', 'R22', 'R23'];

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
    setAvailableCourses(getAvailableCoursesForStudent(studentData));
    setRegisteredCourses(getRegistrationsByStudent(studentEmail));
    
    // Load dynamic data from real sources
    const allCourses = getAllCourses();
    const allStudents = getAllStudents();
    
    // Extract unique departments and years from real data
    const courseDepts = [...new Set(allCourses.map(c => c.department).filter(Boolean))];
    const studentDepts = [...new Set(allStudents.map(s => s.current?.department).filter(Boolean))];
    const uniqueDepts = [...new Set([...courseDepts, ...studentDepts])].sort();
    setDepartments(uniqueDepts);
    
    const courseYears = [...new Set(allCourses.map(c => c.year).filter(Boolean))];
    const studentYears = [...new Set(allStudents.map(s => s.current?.year).filter(Boolean))];
    const uniqueYears = [...new Set([...courseYears, ...studentYears])].sort();
    setYears(uniqueYears);
    
    console.log('Dynamic data loaded for course registration:', {
      departments: uniqueDepts,
      years: uniqueYears
    });
    
    setIsLoading(false);
  }, []);

  const handleRegisterCourse = (course: Course) => {
    if (!student) return;

    try {
      const registration = registerStudentForCourseWithRegulation(student, course, regulation);
      setRegisteredCourses(prev => [...prev, registration]);
      setAvailableCourses(prev => prev.filter(c => c.id !== course.id));
      
      toast({
        title: "Course Registered",
        description: `Successfully registered for ${course.courseName} under ${regulation} regulation.`,
      });
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: "Failed to register for the course. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDropCourse = (registrationId: string) => {
    const registration = registeredCourses.find(r => r.id === registrationId);
    if (!registration) return;

    dropCourse(registrationId);
    setRegisteredCourses(prev => prev.filter(r => r.id !== registrationId));
    
    // Add course back to available courses
    const course = availableCourses.find(c => c.id === registration.courseId);
    if (course) {
      setAvailableCourses(prev => [...prev, course]);
    }
    
    toast({
      title: "Course Dropped",
      description: `Successfully dropped ${registration.courseName}.`,
    });
  };

  const filteredAvailableCourses = availableCourses.filter(course => {
    const matchesSearch = course.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.facultyName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = !filterDepartment || filterDepartment === "all" || course.department === filterDepartment;
    const matchesYear = !filterYear || filterYear === "all" || course.year.toString() === filterYear;
    
    return matchesSearch && matchesDepartment && matchesYear;
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading courses...</div>;
  }

  if (!student) {
    return <div className="flex items-center justify-center h-64">Student not found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold font-headline">Course Registration</h1>
          <p className="text-muted-foreground">
            Register for courses available for your batch, department, and section.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-muted-foreground">
            {student.current?.department} - {student.current?.batch} - {student.current?.section}
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="regulation" className="text-sm">Regulation:</Label>
            <Select value={regulation} onValueChange={setRegulation}>
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {regulations.map((reg) => (
                  <SelectItem key={reg} value={reg}>
                    {reg}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Registration Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredAvailableCourses.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Registered Courses</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{registeredCourses.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Credits</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {registeredCourses.reduce((sum, reg) => {
                const course = availableCourses.find(c => c.id === reg.courseId);
                return sum + (course?.credits || 0);
              }, 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Search and Filter Courses</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="search">Search Courses</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by course name, code, or faculty..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="department">Department</Label>
              <Select value={filterDepartment} onValueChange={setFilterDepartment}>
                <SelectTrigger>
                  <SelectValue placeholder="All departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All departments</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="year">Year</Label>
              <Select value={filterYear} onValueChange={setFilterYear}>
                <SelectTrigger>
                  <SelectValue placeholder="All years" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All years</SelectItem>
                  {years.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm("");
                  setFilterDepartment("all");
                  setFilterYear("all");
                }}
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Available Courses */}
      <Card>
        <CardHeader>
          <CardTitle>Available Courses ({filteredAvailableCourses.length})</CardTitle>
          <CardDescription>Courses you can register for based on your department, batch, and section.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course Code</TableHead>
                <TableHead>Course Name</TableHead>
                <TableHead>Faculty</TableHead>
                <TableHead>Credits</TableHead>
                <TableHead>Classroom</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Enrollment</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAvailableCourses.map((course) => (
                <TableRow key={course.id}>
                  <TableCell className="font-medium">{course.courseCode}</TableCell>
                  <TableCell>{course.courseName}</TableCell>
                  <TableCell>{course.facultyName}</TableCell>
                  <TableCell>{course.credits}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      {course.classroom}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {course.schedule.map((slot, index) => (
                        <div key={index} className="text-sm">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-muted-foreground" />
                            {slot.day}
                          </div>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {slot.startTime} - {slot.endTime}
                          </div>
                        </div>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      {course.currentEnrollment}/{course.maxStudents}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      onClick={() => handleRegisterCourse(course)}
                      disabled={course.currentEnrollment >= course.maxStudents}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Register
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredAvailableCourses.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    No courses available for registration.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Registered Courses */}
      <Card>
        <CardHeader>
          <CardTitle>My Registered Courses ({registeredCourses.length})</CardTitle>
          <CardDescription>Courses you have registered for this semester.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>S.No</TableHead>
                <TableHead>Course Code</TableHead>
                <TableHead>Course Name</TableHead>
                <TableHead>Faculty Name</TableHead>
                <TableHead>Classroom</TableHead>
                <TableHead>Credits</TableHead>
                <TableHead>Regulation</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {registeredCourses.map((registration, index) => (
                <TableRow key={registration.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell className="font-medium">{registration.courseCode}</TableCell>
                  <TableCell>{registration.courseName}</TableCell>
                  <TableCell>{registration.facultyName}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      {registration.classroom}
                    </div>
                  </TableCell>
                  <TableCell>
                    {availableCourses.find(c => c.id === registration.courseId)?.credits || 0}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{registration.regulation}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={registration.status === 'registered' ? 'default' : 'secondary'}>
                      {registration.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDropCourse(registration.id)}
                    >
                      <Minus className="h-4 w-4 mr-1" />
                      Drop
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {registeredCourses.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    No courses registered yet.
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
