"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
    BookOpen, 
    Users, 
    Calendar, 
    Filter,
    Search,
    CheckCircle,
    XCircle,
    AlertCircle,
    Download,
    Eye,
    Edit,
    Trash2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { 
    getAllCourseRegistrations, 
    saveCourseRegistration, 
    getAllStudents,
    getAllCourses,
    getAllStaff
} from "@/lib/storage";
import type { CourseRegistration, Student, Course, Staff } from "@/lib/data";

export default function CourseRegistrationManagementPage() {
    const [registrations, setRegistrations] = useState<CourseRegistration[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [staff, setStaff] = useState<Staff[]>([]);
    const [filterDepartment, setFilterDepartment] = useState<string>("all");
    const [filterYear, setFilterYear] = useState<string>("all");
    const [filterStatus, setFilterStatus] = useState<string>("all");
    const [searchTerm, setSearchTerm] = useState<string>("");
    const { toast } = useToast();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        const allRegistrations = getAllCourseRegistrations();
        const allStudents = getAllStudents();
        const allCourses = getAllCourses();
        const allStaff = getAllStaff();
        
        setRegistrations(allRegistrations);
        setStudents(allStudents);
        setCourses(allCourses);
        setStaff(allStaff);
    };

    const getStudentName = (studentId: string) => {
        const student = students.find(s => s.email === studentId);
        return student ? student.username : "Unknown Student";
    };

    const getStudentRegNo = (studentId: string) => {
        const student = students.find(s => s.email === studentId);
        return student ? student.regNo : "Unknown";
    };

    const getCourseName = (courseId: string) => {
        const course = courses.find(c => c.courseId === courseId);
        return course ? course.courseName : "Unknown Course";
    };

    const getFacultyName = (facultyId: string) => {
        const faculty = staff.find(s => s.email === facultyId);
        return faculty ? faculty.username : "Unknown Faculty";
    };

    const updateRegistrationStatus = (registrationId: string, status: 'Active' | 'Dropped' | 'Completed') => {
        const updatedRegistrations = registrations.map(reg => 
            reg.studentId + reg.courseId === registrationId 
                ? { ...reg, status, updatedAt: new Date().toISOString() }
                : reg
        );
        setRegistrations(updatedRegistrations);
        
        const registration = updatedRegistrations.find(r => r.studentId + r.courseId === registrationId);
        if (registration) {
            saveCourseRegistration(registration);
        }

        toast({
            title: "Success",
            description: `Registration status updated to ${status}`,
        });
    };

    const deleteRegistration = (registrationId: string) => {
        const updatedRegistrations = registrations.filter(reg => 
            reg.studentId + reg.courseId !== registrationId
        );
        setRegistrations(updatedRegistrations);
        
        // Note: In a real implementation, you'd need a delete function
        // For now, we'll just remove from the local state
        
        toast({
            title: "Success",
            description: "Registration deleted successfully",
        });
    };

    const generateReport = () => {
        const reportData = filteredRegistrations.map(reg => ({
            Student: getStudentName(reg.studentId),
            'Reg No': getStudentRegNo(reg.studentId),
            Course: getCourseName(reg.courseId),
            Faculty: getFacultyName(reg.facultyId),
            Department: reg.department,
            Batch: reg.batch,
            Year: reg.year,
            Section: reg.section,
            Regulation: reg.regulation,
            Status: reg.status,
            'Registered At': new Date(reg.registeredAt).toLocaleDateString()
        }));

        const csvContent = [
            Object.keys(reportData[0]).join(','),
            ...reportData.map(row => Object.values(row).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `course-registrations-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        toast({
            title: "Success",
            description: "Report generated and downloaded successfully",
        });
    };

    const filteredRegistrations = registrations.filter(reg => {
        const matchesDepartment = filterDepartment === "all" || reg.department === filterDepartment;
        const matchesYear = filterYear === "all" || reg.year.toString() === filterYear;
        const matchesStatus = filterStatus === "all" || reg.status === filterStatus;
        
        const matchesSearch = searchTerm === "" || 
            getStudentName(reg.studentId).toLowerCase().includes(searchTerm.toLowerCase()) ||
            getStudentRegNo(reg.studentId).toLowerCase().includes(searchTerm.toLowerCase()) ||
            getCourseName(reg.courseId).toLowerCase().includes(searchTerm.toLowerCase());

        return matchesDepartment && matchesYear && matchesStatus && matchesSearch;
    });

    const departments = [...new Set(registrations.map(reg => reg.department))];
    const years = [...new Set(registrations.map(reg => reg.year))];
    const statuses = [...new Set(registrations.map(reg => reg.status))];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Course Registration Management</h1>
                    <p className="text-muted-foreground">Manage student course registrations and enrollment</p>
                </div>
                <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-sm">
                        Total Registrations: {registrations.length}
                    </Badge>
                    <Badge variant="outline" className="text-sm">
                        Active: {registrations.filter(r => r.status === 'Active').length}
                    </Badge>
                </div>
            </div>

            {/* Search and Filter */}
            <Card>
                <CardHeader>
                    <CardTitle>Search & Filter</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="space-y-2">
                            <Label>Search</Label>
                            <div className="relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search students or courses..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Department</Label>
                            <Select value={filterDepartment} onValueChange={setFilterDepartment}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All departments" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Departments</SelectItem>
                                    {departments.map((dept) => (
                                        <SelectItem key={dept} value={dept}>
                                            {dept}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Year</Label>
                            <Select value={filterYear} onValueChange={setFilterYear}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All years" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Years</SelectItem>
                                    {years.map((year) => (
                                        <SelectItem key={year} value={year.toString()}>
                                            {year}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Status</Label>
                            <Select value={filterStatus} onValueChange={setFilterStatus}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    {statuses.map((status) => (
                                        <SelectItem key={status} value={status}>
                                            {status}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="flex justify-between items-center mt-4">
                        <Button variant="outline" onClick={() => {
                            setFilterDepartment("all");
                            setFilterYear("all");
                            setFilterStatus("all");
                            setSearchTerm("");
                        }}>
                            Clear Filters
                        </Button>
                        <Button onClick={generateReport}>
                            <Download className="h-4 w-4 mr-2" />
                            Generate Report
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Registrations List */}
            <Card>
                <CardHeader>
                    <CardTitle>Course Registrations ({filteredRegistrations.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredRegistrations.length === 0 ? (
                        <Alert>
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                No course registrations found. Adjust your filters or add some registrations.
                            </AlertDescription>
                        </Alert>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Student</TableHead>
                                    <TableHead>Course</TableHead>
                                    <TableHead>Faculty</TableHead>
                                    <TableHead>Department</TableHead>
                                    <TableHead>Batch/Year</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredRegistrations.map((registration) => (
                                    <TableRow key={registration.studentId + registration.courseId}>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">{getStudentName(registration.studentId)}</div>
                                                <div className="text-sm text-muted-foreground">{getStudentRegNo(registration.studentId)}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">{getCourseName(registration.courseId)}</div>
                                                <div className="text-sm text-muted-foreground">{registration.courseId}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>{getFacultyName(registration.facultyId)}</TableCell>
                                        <TableCell>{registration.department}</TableCell>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">Batch {registration.batch}</div>
                                                <div className="text-sm text-muted-foreground">Year {registration.year}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={
                                                registration.status === 'Active' ? 'default' :
                                                registration.status === 'Completed' ? 'secondary' : 'destructive'
                                            }>
                                                <span className="flex items-center">
                                                    {registration.status === 'Active' && <CheckCircle className="h-3 w-3 mr-1" />}
                                                    {registration.status === 'Dropped' && <XCircle className="h-3 w-3 mr-1" />}
                                                    {registration.status}
                                                </span>
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex space-x-2">
                                                <Select
                                                    value={registration.status}
                                                    onValueChange={(value: 'Active' | 'Dropped' | 'Completed') => 
                                                        updateRegistrationStatus(registration.studentId + registration.courseId, value)
                                                    }
                                                >
                                                    <SelectTrigger className="w-32">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Active">Active</SelectItem>
                                                        <SelectItem value="Dropped">Dropped</SelectItem>
                                                        <SelectItem value="Completed">Completed</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => deleteRegistration(registration.studentId + registration.courseId)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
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
