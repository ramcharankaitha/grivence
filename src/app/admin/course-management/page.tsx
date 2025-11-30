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
  Plus, 
  Edit, 
  Trash2, 
  BookOpen, 
  Users, 
  Calendar,
  MapPin,
  Clock,
  GraduationCap,
  FileText,
  Download
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSupabase } from "@/hooks/use-supabase";
import { 
  getAllCourses,
  saveCourse,
  deleteCourse,
  getAllStaff,
  generateRegistrationReport
} from "@/lib/storage";
import type { Course, Staff } from "@/lib/data";

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function CourseManagementPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [faculty, setFaculty] = useState<Staff[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { storageFunctions, isLoading: supabaseLoading } = useSupabase();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [reportFilters, setReportFilters] = useState({
    department: 'all',
    batch: 'all',
    year: 'all',
    section: 'all',
    facultyId: 'all'
  });
  
  // Dynamic data from real sources
  const [departments, setDepartments] = useState<string[]>([]);
  const [batches, setBatches] = useState<string[]>([]);
  const [sections, setSections] = useState<string[]>([]);
  const [years, setYears] = useState<number[]>([]);
  
  const { toast } = useToast();

  const [courseForm, setCourseForm] = useState({
    courseCode: '',
    courseName: '',
    credits: 3,
    facultyId: '',
    department: '',
    batch: '',
    year: 1,
    section: '',
    classroom: '',
    maxStudents: 30,
    schedule: [{ day: 'Monday', startTime: '09:00', endTime: '10:00' }]
  });

  useEffect(() => {
    const loadData = async () => {
      if (!storageFunctions) return;
      
      try {
        const [coursesData, staffData, studentsData] = await Promise.all([
          storageFunctions.getAllCourses(),
          storageFunctions.getAllStaff(),
          storageFunctions.getAllStudents()
        ]);
        
        setCourses(coursesData || []);
        setFaculty((staffData || []).filter(s => s.current));
        
        // Extract dynamic data from real sources
        const allStudents = studentsData || [];
        const allCourses = coursesData || [];
        
        // Get unique departments from students and courses
        const studentDepts = [...new Set(allStudents.map(s => s.current?.department).filter(Boolean))];
        const courseDepts = [...new Set(allCourses.map(c => c.department).filter(Boolean))];
        const uniqueDepts = [...new Set([...studentDepts, ...courseDepts])];
        setDepartments(uniqueDepts);
        
        // Get unique batches from students and courses
        const studentBatches = [...new Set(allStudents.map(s => s.current?.batch).filter(Boolean))];
        const courseBatches = [...new Set(allCourses.map(c => c.batch).filter(Boolean))];
        const uniqueBatches = [...new Set([...studentBatches, ...courseBatches])];
        setBatches(uniqueBatches);
        
        // Get unique sections from students and courses
        const studentSections = [...new Set(allStudents.map(s => s.current?.section).filter(Boolean))];
        const courseSections = [...new Set(allCourses.map(c => c.section).filter(Boolean))];
        const uniqueSections = [...new Set([...studentSections, ...courseSections])];
        setSections(uniqueSections);
        
        // Get unique years from students and courses
        const studentYears = [...new Set(allStudents.map(s => s.current?.year).filter(Boolean))];
        const courseYears = [...new Set(allCourses.map(c => c.year).filter(Boolean))];
        const uniqueYears = [...new Set([...studentYears, ...courseYears])].sort();
        setYears(uniqueYears);
        
        console.log('Dynamic data loaded:', {
          departments: uniqueDepts,
          batches: uniqueBatches,
          sections: uniqueSections,
          years: uniqueYears
        });
        
      } catch (error) {
        console.error('Error loading data:', error);
        toast({
          title: "Error",
          description: "Failed to load course data. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (storageFunctions) {
      loadData();
    }
  }, [storageFunctions]);

  const handleCreateCourse = () => {
    if (!courseForm.courseCode || !courseForm.courseName || !courseForm.facultyId) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const selectedFaculty = faculty.find(f => f.email === courseForm.facultyId);
    if (!selectedFaculty?.current) {
      toast({
        title: "Error",
        description: "Selected faculty not found.",
        variant: "destructive",
      });
      return;
    }

    const newCourse: Course = {
      id: `COURSE_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      courseCode: courseForm.courseCode,
      courseName: courseForm.courseName,
      credits: courseForm.credits,
      facultyId: courseForm.facultyId,
      facultyName: selectedFaculty.current.name,
      department: courseForm.department,
      batch: courseForm.batch,
      year: courseForm.year,
      section: courseForm.section,
      classroom: courseForm.classroom,
      schedule: courseForm.schedule,
      maxStudents: courseForm.maxStudents,
      currentEnrollment: 0,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Note: This would need to be updated to use Supabase in a real implementation
    // For now, we'll keep the localStorage approach
    saveCourse(newCourse);
    setCourses(getAllCourses());
    setShowCreateDialog(false);
    resetForm();
    
    toast({
      title: "Course Created",
      description: `${newCourse.courseName} has been created successfully.`,
    });
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    setCourseForm({
      courseCode: course.courseCode,
      courseName: course.courseName,
      credits: course.credits,
      facultyId: course.facultyId,
      department: course.department,
      batch: course.batch,
      year: course.year,
      section: course.section,
      classroom: course.classroom,
      maxStudents: course.maxStudents,
      schedule: course.schedule
    });
    setShowEditDialog(true);
  };

  const handleUpdateCourse = () => {
    if (!editingCourse) return;

    const selectedFaculty = faculty.find(f => f.email === courseForm.facultyId);
    if (!selectedFaculty?.current) {
      toast({
        title: "Error",
        description: "Selected faculty not found.",
        variant: "destructive",
      });
      return;
    }

    const updatedCourse: Course = {
      ...editingCourse,
      courseCode: courseForm.courseCode,
      courseName: courseForm.courseName,
      credits: courseForm.credits,
      facultyId: courseForm.facultyId,
      facultyName: selectedFaculty.current.name,
      department: courseForm.department,
      batch: courseForm.batch,
      year: courseForm.year,
      section: courseForm.section,
      classroom: courseForm.classroom,
      schedule: courseForm.schedule,
      maxStudents: courseForm.maxStudents,
      updatedAt: new Date().toISOString()
    };

    saveCourse(updatedCourse);
    setCourses(getAllCourses());
    setShowEditDialog(false);
    setEditingCourse(null);
    resetForm();
    
    toast({
      title: "Course Updated",
      description: `${updatedCourse.courseName} has been updated successfully.`,
    });
  };

  const handleDeleteCourse = (courseId: string) => {
    const course = courses.find(c => c.id === courseId);
    if (course) {
      deleteCourse(courseId);
      setCourses(getAllCourses());
      toast({
        title: "Course Deleted",
        description: `${course.courseName} has been deleted successfully.`,
      });
    }
  };

  const resetForm = () => {
    setCourseForm({
      courseCode: '',
      courseName: '',
      credits: 3,
      facultyId: '',
      department: '',
      batch: '',
      year: 1,
      section: '',
      classroom: '',
      maxStudents: 30,
      schedule: [{ day: 'Monday', startTime: '09:00', endTime: '10:00' }]
    });
  };

  const addScheduleSlot = () => {
    setCourseForm(prev => ({
      ...prev,
      schedule: [...prev.schedule, { day: 'Monday', startTime: '09:00', endTime: '10:00' }]
    }));
  };

  const removeScheduleSlot = (index: number) => {
    setCourseForm(prev => ({
      ...prev,
      schedule: prev.schedule.filter((_, i) => i !== index)
    }));
  };

  const updateScheduleSlot = (index: number, field: string, value: string) => {
    setCourseForm(prev => ({
      ...prev,
      schedule: prev.schedule.map((slot, i) => 
        i === index ? { ...slot, [field]: value } : slot
      )
    }));
  };

  const generateReport = () => {
    const filters = {
      department: reportFilters.department === 'all' ? undefined : reportFilters.department,
      batch: reportFilters.batch === 'all' ? undefined : reportFilters.batch,
      year: reportFilters.year === 'all' ? undefined : parseInt(reportFilters.year),
      section: reportFilters.section === 'all' ? undefined : reportFilters.section,
      facultyId: reportFilters.facultyId === 'all' ? undefined : reportFilters.facultyId
    };

    const report = generateRegistrationReport(filters);
    
    // Create CSV content
    const csvContent = [
      ['S.No', 'Student Name', 'Reg No', 'Course Code', 'Course Name', 'Faculty Name', 'Classroom', 'Department', 'Batch', 'Year', 'Section', 'Registered At'],
      ...report.map((reg, index) => [
        index + 1,
        reg.studentName,
        reg.studentRegNo,
        reg.courseCode,
        reg.courseName,
        reg.facultyName,
        reg.classroom,
        reg.department,
        reg.batch,
        reg.year,
        reg.section,
        new Date(reg.registeredAt).toLocaleDateString()
      ])
    ].map(row => row.join(',')).join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `course_registrations_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Report Generated",
      description: `Registration report with ${report.length} records has been downloaded.`,
    });
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading courses...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold font-headline">Course Management</h1>
          <p className="text-muted-foreground">Manage courses and generate registration reports.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowReportDialog(true)}>
            <FileText className="mr-2 h-4 w-4" />
            Generate Report
          </Button>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Course
          </Button>
        </div>
      </div>

      {/* Course Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{courses.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{courses.filter(c => c.isActive).length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Enrollments</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {courses.reduce((sum, c) => sum + c.currentEnrollment, 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Faculty Teaching</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(courses.map(c => c.facultyId)).size}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Courses Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Courses</CardTitle>
          <CardDescription>Manage and view all courses in the system.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course Code</TableHead>
                <TableHead>Course Name</TableHead>
                <TableHead>Faculty</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Batch/Year/Section</TableHead>
                <TableHead>Classroom</TableHead>
                <TableHead>Enrollment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map((course) => (
                <TableRow key={course.id}>
                  <TableCell className="font-medium">{course.courseCode}</TableCell>
                  <TableCell>{course.courseName}</TableCell>
                  <TableCell>{course.facultyName}</TableCell>
                  <TableCell>{course.department}</TableCell>
                  <TableCell>{course.batch}/{course.year}/{course.section}</TableCell>
                  <TableCell>{course.classroom}</TableCell>
                  <TableCell>
                    {course.currentEnrollment}/{course.maxStudents}
                  </TableCell>
                  <TableCell>
                    <Badge variant={course.isActive ? "default" : "secondary"}>
                      {course.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditCourse(course)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteCourse(course.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Course Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Course</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="courseCode">Course Code *</Label>
                <Input
                  id="courseCode"
                  value={courseForm.courseCode}
                  onChange={(e) => setCourseForm(prev => ({ ...prev, courseCode: e.target.value }))}
                  placeholder="e.g., CS101"
                />
              </div>
              <div>
                <Label htmlFor="courseName">Course Name *</Label>
                <Input
                  id="courseName"
                  value={courseForm.courseName}
                  onChange={(e) => setCourseForm(prev => ({ ...prev, courseName: e.target.value }))}
                  placeholder="e.g., Data Structures"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="credits">Credits</Label>
                <Input
                  id="credits"
                  type="number"
                  value={courseForm.credits}
                  onChange={(e) => setCourseForm(prev => ({ ...prev, credits: parseInt(e.target.value) || 3 }))}
                />
              </div>
              <div>
                <Label htmlFor="maxStudents">Max Students</Label>
                <Input
                  id="maxStudents"
                  type="number"
                  value={courseForm.maxStudents}
                  onChange={(e) => setCourseForm(prev => ({ ...prev, maxStudents: parseInt(e.target.value) || 30 }))}
                />
              </div>
              <div>
                <Label htmlFor="classroom">Classroom</Label>
                <Input
                  id="classroom"
                  value={courseForm.classroom}
                  onChange={(e) => setCourseForm(prev => ({ ...prev, classroom: e.target.value }))}
                  placeholder="e.g., A101"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label htmlFor="faculty">Faculty *</Label>
                <Select value={courseForm.facultyId} onValueChange={(value) => setCourseForm(prev => ({ ...prev, facultyId: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select faculty" />
                  </SelectTrigger>
                  <SelectContent>
                    {faculty.map((f) => (
                      <SelectItem key={f.email} value={f.email}>
                        {f.current?.name} ({f.current?.designation})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="department">Department</Label>
                <Select value={courseForm.department} onValueChange={(value) => setCourseForm(prev => ({ ...prev, department: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="batch">Batch</Label>
                <Select value={courseForm.batch} onValueChange={(value) => setCourseForm(prev => ({ ...prev, batch: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch} value={batch}>
                        {batch}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="year">Year</Label>
                <Select value={courseForm.year.toString()} onValueChange={(value) => setCourseForm(prev => ({ ...prev, year: parseInt(value) }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="section">Section</Label>
              <Select value={courseForm.section} onValueChange={(value) => setCourseForm(prev => ({ ...prev, section: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select section" />
                </SelectTrigger>
                <SelectContent>
                  {sections.map((section) => (
                    <SelectItem key={section} value={section}>
                      {section}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Schedule</Label>
              <div className="space-y-2">
                {courseForm.schedule.map((slot, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <Select value={slot.day} onValueChange={(value) => updateScheduleSlot(index, 'day', value)}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {days.map((day) => (
                          <SelectItem key={day} value={day}>
                            {day}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      type="time"
                      value={slot.startTime}
                      onChange={(e) => updateScheduleSlot(index, 'startTime', e.target.value)}
                      className="w-32"
                    />
                    <Input
                      type="time"
                      value={slot.endTime}
                      onChange={(e) => updateScheduleSlot(index, 'endTime', e.target.value)}
                      className="w-32"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => removeScheduleSlot(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button size="sm" variant="outline" onClick={addScheduleSlot}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Schedule Slot
                </Button>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateCourse}>
                Create Course
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Course Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Course</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Same form as create, but with update handler */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="editCourseCode">Course Code *</Label>
                <Input
                  id="editCourseCode"
                  value={courseForm.courseCode}
                  onChange={(e) => setCourseForm(prev => ({ ...prev, courseCode: e.target.value }))}
                  placeholder="e.g., CS101"
                />
              </div>
              <div>
                <Label htmlFor="editCourseName">Course Name *</Label>
                <Input
                  id="editCourseName"
                  value={courseForm.courseName}
                  onChange={(e) => setCourseForm(prev => ({ ...prev, courseName: e.target.value }))}
                  placeholder="e.g., Data Structures"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="editCredits">Credits</Label>
                <Input
                  id="editCredits"
                  type="number"
                  value={courseForm.credits}
                  onChange={(e) => setCourseForm(prev => ({ ...prev, credits: parseInt(e.target.value) || 3 }))}
                />
              </div>
              <div>
                <Label htmlFor="editMaxStudents">Max Students</Label>
                <Input
                  id="editMaxStudents"
                  type="number"
                  value={courseForm.maxStudents}
                  onChange={(e) => setCourseForm(prev => ({ ...prev, maxStudents: parseInt(e.target.value) || 30 }))}
                />
              </div>
              <div>
                <Label htmlFor="editClassroom">Classroom</Label>
                <Input
                  id="editClassroom"
                  value={courseForm.classroom}
                  onChange={(e) => setCourseForm(prev => ({ ...prev, classroom: e.target.value }))}
                  placeholder="e.g., A101"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label htmlFor="editFaculty">Faculty *</Label>
                <Select value={courseForm.facultyId} onValueChange={(value) => setCourseForm(prev => ({ ...prev, facultyId: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select faculty" />
                  </SelectTrigger>
                  <SelectContent>
                    {faculty.map((f) => (
                      <SelectItem key={f.email} value={f.email}>
                        {f.current?.name} ({f.current?.designation})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="editDepartment">Department</Label>
                <Select value={courseForm.department} onValueChange={(value) => setCourseForm(prev => ({ ...prev, department: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="editBatch">Batch</Label>
                <Select value={courseForm.batch} onValueChange={(value) => setCourseForm(prev => ({ ...prev, batch: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch} value={batch}>
                        {batch}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="editYear">Year</Label>
                <Select value={courseForm.year.toString()} onValueChange={(value) => setCourseForm(prev => ({ ...prev, year: parseInt(value) }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="editSection">Section</Label>
              <Select value={courseForm.section} onValueChange={(value) => setCourseForm(prev => ({ ...prev, section: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select section" />
                </SelectTrigger>
                <SelectContent>
                  {sections.map((section) => (
                    <SelectItem key={section} value={section}>
                      {section}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Schedule</Label>
              <div className="space-y-2">
                {courseForm.schedule.map((slot, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <Select value={slot.day} onValueChange={(value) => updateScheduleSlot(index, 'day', value)}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {days.map((day) => (
                          <SelectItem key={day} value={day}>
                            {day}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      type="time"
                      value={slot.startTime}
                      onChange={(e) => updateScheduleSlot(index, 'startTime', e.target.value)}
                      className="w-32"
                    />
                    <Input
                      type="time"
                      value={slot.endTime}
                      onChange={(e) => updateScheduleSlot(index, 'endTime', e.target.value)}
                      className="w-32"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => removeScheduleSlot(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button size="sm" variant="outline" onClick={addScheduleSlot}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Schedule Slot
                </Button>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpdateCourse}>
                Update Course
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Report Generation Dialog */}
      <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Registration Report</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="reportDepartment">Department</Label>
                <Select value={reportFilters.department} onValueChange={(value) => setReportFilters(prev => ({ ...prev, department: value }))}>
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
                <Label htmlFor="reportBatch">Batch</Label>
                <Select value={reportFilters.batch} onValueChange={(value) => setReportFilters(prev => ({ ...prev, batch: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="All batches" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All batches</SelectItem>
                    {batches.map((batch) => (
                      <SelectItem key={batch} value={batch}>
                        {batch}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="reportYear">Year</Label>
                <Select value={reportFilters.year} onValueChange={(value) => setReportFilters(prev => ({ ...prev, year: value }))}>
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
              <div>
                <Label htmlFor="reportSection">Section</Label>
                <Select value={reportFilters.section} onValueChange={(value) => setReportFilters(prev => ({ ...prev, section: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="All sections" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All sections</SelectItem>
                    {sections.map((section) => (
                      <SelectItem key={section} value={section}>
                        {section}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="reportFaculty">Faculty</Label>
              <Select value={reportFilters.facultyId} onValueChange={(value) => setReportFilters(prev => ({ ...prev, facultyId: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All faculty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All faculty</SelectItem>
                  {faculty.map((f) => (
                    <SelectItem key={f.email} value={f.email}>
                      {f.current?.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowReportDialog(false)}>
                Cancel
              </Button>
              <Button onClick={generateReport}>
                <Download className="mr-2 h-4 w-4" />
                Generate Report
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
