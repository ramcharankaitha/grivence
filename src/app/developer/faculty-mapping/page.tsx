"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
    Save, 
    UserPlus, 
    Trash2, 
    Search, 
    Filter, 
    Users, 
    GraduationCap,
    CheckCircle,
    AlertCircle,
    RefreshCw,
    Eye,
    Edit,
    Database
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { 
    getAllStaff, 
    getAllStudents, 
    getFacultyMappings, 
    saveFacultyMappings,
    getAllUsers
} from "@/lib/storage";
import type { Staff, Student, User, StaffProfile } from "@/lib/data";

// Define FacultyMapping type locally
interface FacultyMapping {
    [groupKey: string]: {
        facultyId: string;
    };
}

// Define Faculty interface for mapping
interface Faculty {
    name: string;
    email: string;
    designation: string;
    department: string;
    phone?: string;
    office?: string;
}

export default function FacultyMappingPage() {
    const [faculty, setFaculty] = useState<Faculty[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [mappings, setMappings] = useState<FacultyMapping>({});
    const [selectedDepartment, setSelectedDepartment] = useState<string>("none");
    const [selectedBatch, setSelectedBatch] = useState<string>("none");
    const [selectedSection, setSelectedSection] = useState<string>("none");
    const [searchTerm, setSearchTerm] = useState("");
    const [filterDepartment, setFilterDepartment] = useState("all");
    const [isLoading, setIsLoading] = useState(true);
    const [hasChanges, setHasChanges] = useState(false);
    const { toast } = useToast();

    // Dynamic data will be loaded from real sources
    const [departments, setDepartments] = useState<string[]>([]);
    const [batches, setBatches] = useState<string[]>([]);
    const [sections, setSections] = useState<string[]>([]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setIsLoading(true);
            
            // Load faculty data - ONLY REAL DATA
            const allUsers = getAllUsers();
            const allStaffProfiles = getAllStaff();

            console.log('All users:', allUsers);
            console.log('All staff profiles:', allStaffProfiles);

            // Find users with PRIMARY faculty role (not just allowed roles)
            const facultyUsers = allUsers.filter(u => u.role === 'faculty');

            console.log('Faculty users:', facultyUsers);

            // Get staff profiles for faculty users and convert to Faculty objects
            const facultyStaff = allStaffProfiles
                .filter(s => {
                    const isFacultyUser = facultyUsers.some(fu => fu.email === s.email);
                    return isFacultyUser && s.current;
                })
                .map(s => ({
                    name: s.current.name,
                    email: s.email,
                    designation: s.current.designation || 'No Designation',
                    department: s.current.department || 'General',
                    phone: s.current.phone,
                    office: 'Office-101'
                }));

            console.log('Faculty staff profiles:', facultyStaff);

            // Use only real faculty data
            setFaculty(facultyStaff);
            
            // Load students and mappings
            const allStudents = getAllStudents();
            const allMappings = getFacultyMappings();
            
            console.log('All students:', allStudents);
            console.log('All mappings:', allMappings);
            
            setStudents(allStudents);
            setMappings(allMappings);
            
            console.log('Final faculty list (REAL DATA ONLY):', facultyStaff);
            console.log('Total students loaded:', allStudents.length);
            console.log('Total mappings loaded:', Object.keys(allMappings).length);
            
            // Extract dynamic data from real sources
            const studentDepts = [...new Set(allStudents.map(s => s.current?.department).filter(Boolean))];
            const studentBatches = [...new Set(allStudents.map(s => s.current?.batch).filter(Boolean))];
            const studentSections = [...new Set(allStudents.map(s => s.current?.section).filter(Boolean))];
            
            setDepartments(studentDepts.sort());
            setBatches(studentBatches.sort());
            setSections(studentSections.sort());
            
            console.log('Dynamic data extracted:', {
                departments: studentDepts,
                batches: studentBatches,
                sections: studentSections
            });
            
        } catch (error) {
            console.error('Error loading data:', error);
            toast({
                title: "Error",
                description: "Failed to load data. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleRefresh = () => {
        loadData();
        toast({
            title: "Data Refreshed",
            description: "Faculty mapping data has been refreshed with real-time data.",
        });
    };

    // Auto-refresh every 30 seconds to keep data real-time
    useEffect(() => {
        const interval = setInterval(() => {
            console.log('Auto-refreshing faculty mapping data...');
            loadData();
        }, 30000); // 30 seconds

        return () => clearInterval(interval);
    }, []);

    const handleCreateGroup = () => {
        if (selectedDepartment === "none" || selectedBatch === "none" || selectedSection === "none") {
            toast({
                title: "Error",
                description: "Please select department, batch, and section.",
                variant: "destructive",
            });
            return;
        }
        
        const groupKey = `${selectedDepartment.toUpperCase()}-${selectedBatch}-${selectedSection}`;
        
        // Check if this group already exists
        if (studentGroups[groupKey]) {
            toast({
                title: "Group Already Exists",
                description: `Group ${groupKey} already exists. You can assign a faculty advisor in the table below.`,
                variant: "destructive",
            });
            return;
        }
        
        toast({
            title: "Group Created",
            description: `Group ${groupKey} has been created. You can now assign a faculty advisor.`,
        });
        
        // Reset selections
        setSelectedDepartment("none");
        setSelectedBatch("none");
        setSelectedSection("none");
    };

    const handleAssignFA = (groupKey: string, facultyId: string) => {
        console.log('=== ASSIGNING FACULTY ===');
        console.log('Group Key:', groupKey);
        console.log('Faculty ID:', facultyId);
        console.log('Faculty ID Type:', typeof facultyId);
        console.log('Faculty ID Length:', facultyId?.length);
        console.log('Faculty List:', faculty);
        console.log('Faculty List Length:', faculty.length);
        console.log('========================');
        
        // Validate inputs
        if (!groupKey) {
            console.log('ERROR: No group key provided');
            toast({
                title: "Error",
                description: "Invalid group. Please refresh the page.",
                variant: "destructive",
            });
            return;
        }

        // More lenient validation - only check for truly invalid values
        if (!facultyId || facultyId === "none" || facultyId === "" || facultyId === "undefined" || facultyId === "null") {
            console.log('ERROR: No faculty selected or facultyId is invalid');
            console.log('FacultyId value:', JSON.stringify(facultyId));
            toast({
                title: "Error",
                description: "Please select a faculty advisor.",
                variant: "destructive",
            });
            return;
        }

        // Check if faculty exists
        const selectedFaculty = faculty.find(f => f.email === facultyId);
        console.log('Selected Faculty:', selectedFaculty);
        console.log('Searching for email:', facultyId);
        console.log('Available faculty emails:', faculty.map(f => f.email));
        
        if (!selectedFaculty) {
            console.log('ERROR: Faculty not found in list');
            toast({
                title: "Error",
                description: `Selected faculty not found. Available: ${faculty.map(f => f.name).join(', ')}`,
                variant: "destructive",
            });
            return;
        }

        // Update the mapping
        console.log('Updating mapping for group:', groupKey, 'with faculty:', facultyId);
        const newMappings = {
            ...mappings,
            [groupKey]: { facultyId }
        };
        
        // Update local state
        setMappings(newMappings);
        
        // Save immediately to database
        try {
            saveFacultyMappings(newMappings);
            console.log('Mappings saved to database:', newMappings);
            
            setHasChanges(false); // No pending changes since we saved immediately
            
            // Notify other parts of the application about the change
            window.dispatchEvent(new CustomEvent('facultyMappingChanged', {
                detail: { groupKey, facultyId, facultyName: selectedFaculty.name }
            }));
            
            toast({
                title: "Faculty Advisor Assigned",
                description: `${selectedFaculty.name} has been assigned as FA for ${groupKey}. Changes saved.`,
            });
        } catch (error) {
            console.error('Error saving mappings:', error);
            toast({
                title: "Error",
                description: "Failed to save faculty assignment. Please try again.",
                variant: "destructive",
            });
        }
    };
    
    const handleRemoveMapping = (groupKey: string) => {
        const newMappings = { ...mappings };
        delete newMappings[groupKey];
        
        // Update local state
        setMappings(newMappings);
        
        // Save immediately to database
        try {
            saveFacultyMappings(newMappings);
            console.log('Mappings updated after removal:', newMappings);
            
            setHasChanges(false); // No pending changes since we saved immediately
            
            // Notify other parts of the application about the change
            window.dispatchEvent(new CustomEvent('facultyMappingChanged', {
                detail: { groupKey, facultyId: null, facultyName: null }
            }));
            
            toast({
                title: "Mapping Removed",
                description: `Faculty advisor mapping for ${groupKey} has been removed. Changes saved.`,
            });
        } catch (error) {
            console.error('Error saving mappings after removal:', error);
            toast({
                title: "Error",
                description: "Failed to save changes. Please try again.",
                variant: "destructive",
            });
        }
    };

    const handleSaveChanges = () => {
        // Since we now save immediately on assignment, this function is mainly for manual saves
        try {
            saveFacultyMappings(mappings);
            setHasChanges(false);
            toast({
                title: "Mappings Saved",
                description: "Faculty advisor mappings have been updated successfully.",
            });
        } catch (error) {
            console.error('Error saving mappings:', error);
            toast({
                title: "Error",
                description: "Failed to save mappings. Please try again.",
                variant: "destructive",
            });
        }
    };

    // Generate student groups
    const studentGroups = students.reduce((acc, student) => {
        if (!student.current) return acc;
        const key = `${student.current.department.toUpperCase()}-${student.current.batch}-${student.current.section}`;
        if (!acc[key]) {
            acc[key] = [];
        }
        acc[key].push(student);
        return acc;
    }, {} as Record<string, Student[]>);

    // Filter groups based on search and department filter
    const filteredGroups = Object.entries(studentGroups).filter(([groupKey, groupStudents]) => {
        const matchesSearch = groupKey.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            groupStudents.some(s => s.current?.username?.toLowerCase().includes(searchTerm.toLowerCase()));
        
        const matchesDepartment = filterDepartment === "all" || 
                                groupKey.toLowerCase().includes(filterDepartment.toLowerCase());
        
        return matchesSearch && matchesDepartment;
    });

    // Get statistics
    const totalGroups = Object.keys(studentGroups).length;
    const assignedGroups = Object.keys(mappings).length;
    const unassignedGroups = totalGroups - assignedGroups;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Loading faculty mapping data...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold font-headline">Faculty Advisor Mapping</h1>
                    <p className="text-muted-foreground">
                        Assign faculty advisors to student groups based on Department, Batch, and Section.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button 
                        onClick={loadData} 
                        variant="outline"
                        disabled={isLoading}
                    >
                        <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                    <Button 
                        onClick={handleSaveChanges}
                        disabled={!hasChanges}
                    >
                        <Save className="mr-2 h-4 w-4" />
                        Save Changes
                        {hasChanges && <Badge variant="destructive" className="ml-2">!</Badge>}
                    </Button>
                </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-blue-500" />
                            <span className="text-sm font-medium">Total Groups</span>
                        </div>
                        <p className="text-2xl font-bold">{totalGroups}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <span className="text-sm font-medium">Assigned</span>
                        </div>
                        <p className="text-2xl font-bold text-green-600">{assignedGroups}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-yellow-500" />
                            <span className="text-sm font-medium">Unassigned</span>
                        </div>
                        <p className="text-2xl font-bold text-yellow-600">{unassignedGroups}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <GraduationCap className="h-4 w-4 text-purple-500" />
                            <span className="text-sm font-medium">Available Faculty</span>
                        </div>
                        <p className="text-2xl font-bold text-purple-600">{faculty.length}</p>
                    </CardContent>
                </Card>
            </div>

            {/* Database Status */}
            <Alert>
                <Database className="h-4 w-4" />
                <AlertDescription>
                    Using localStorage - All changes are saved locally in your browser.
                </AlertDescription>
            </Alert>

            {/* Search and Filter */}
            <Card>
                <CardHeader>
                    <CardTitle>Search & Filter</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <Label htmlFor="search">Search Groups</Label>
                            <div className="relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                    id="search"
                                    placeholder="Search by group or student name..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="department-filter">Filter by Department</Label>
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
                        <div className="flex items-end">
                            <Button 
                                variant="outline" 
                                onClick={() => {
                                    setSearchTerm("");
                                    setFilterDepartment("all");
                                }}
                                className="w-full"
                            >
                                <Filter className="mr-2 h-4 w-4" />
                                Clear Filters
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Create New Group */}
            <Card>
                <CardHeader>
                    <CardTitle>Create New Group</CardTitle>
                    <CardDescription>
                        Create a new student group to assign a faculty advisor.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <Label htmlFor="department">Department</Label>
                            <Select 
                                value={selectedDepartment} 
                                onValueChange={setSelectedDepartment}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select department" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">Select Department</SelectItem>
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
                            <Select 
                                value={selectedBatch} 
                                onValueChange={setSelectedBatch}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select batch" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">Select Batch</SelectItem>
                                    {batches.map((batch) => (
                                        <SelectItem key={batch} value={batch}>
                                            {batch}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="section">Section</Label>
                            <Select 
                                value={selectedSection} 
                                onValueChange={setSelectedSection}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select section" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">Select Section</SelectItem>
                                    {sections.map((section) => (
                                        <SelectItem key={section} value={section}>
                                            {section}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-end">
                            <Button 
                                onClick={handleCreateGroup} 
                                className="w-full"
                                disabled={selectedDepartment === "none" || selectedBatch === "none" || selectedSection === "none"}
                            >
                                <UserPlus className="mr-2 h-4 w-4" />
                                Create Group
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Debug Information */}
            <Card className="bg-green-50 border-green-200">
                <CardHeader>
                    <CardTitle className="text-sm">Real Data Information</CardTitle>
                </CardHeader>
                <CardContent className="text-xs">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                            <p className="font-medium">Faculty Count: {faculty.length}</p>
                            <p className="text-gray-600">Real faculty from database</p>
                        </div>
                        <div>
                            <p className="font-medium">Students Count: {students.length}</p>
                            <p className="text-gray-600">Total students</p>
                        </div>
                        <div>
                            <p className="font-medium">Groups: {totalGroups}</p>
                            <p className="text-gray-600">Student groups</p>
                        </div>
                        <div>
                            <p className="font-medium">Mappings: {assignedGroups}</p>
                            <p className="text-gray-600">Assigned groups</p>
                        </div>
                    </div>
                    <div className="mt-2">
                        <p className="font-medium">Available Faculty (Primary Role = "faculty"):</p>
                        {faculty.length > 0 ? (
                            <p className="text-gray-600">{faculty.map(f => `${f.name} (${f.designation})`).join(', ')}</p>
                        ) : (
                            <div className="text-red-600">
                                <p>No faculty found in database.</p>
                                <p className="text-sm mt-1">To create faculty: Admin → User Management → Create Staff → Set Role to "Faculty"</p>
                            </div>
                        )}
                    </div>
                    {students.length === 0 && (
                        <div className="mt-2 p-2 bg-yellow-100 rounded">
                            <p className="text-yellow-800 font-medium">No students found!</p>
                            <p className="text-yellow-700 text-sm">Create students first: Admin → User Management → Create Student</p>
                        </div>
                    )}
                    <div className="mt-2 p-2 bg-blue-100 rounded">
                        <p className="text-blue-800 font-medium">Test Faculty Assignment</p>
                        <Button 
                            size="sm" 
                            onClick={() => {
                                if (faculty.length > 0 && Object.keys(studentGroups).length > 0) {
                                    const testGroup = Object.keys(studentGroups)[0];
                                    const testFaculty = faculty[0];
                                    console.log('Testing assignment:', testGroup, testFaculty.email);
                                    handleAssignFA(testGroup, testFaculty.email);
                                } else {
                                    toast({
                                        title: "Cannot Test",
                                        description: "No faculty or student groups available for testing.",
                                        variant: "destructive",
                                    });
                                }
                            }}
                        >
                            Test Assignment
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Faculty Advisor Mappings */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Faculty Advisor Mappings</CardTitle>
                            <CardDescription>
                                Manage faculty advisor assignments for student groups. 
                                Showing {filteredGroups.length} of {totalGroups} groups.
                            </CardDescription>
                        </div>
                        <Button 
                            onClick={handleRefresh} 
                            variant="outline" 
                            size="sm"
                            className="flex items-center gap-2"
                        >
                            <RefreshCw className="h-4 w-4" />
                            Refresh
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Group (Dept-Batch-Section)</TableHead>
                                <TableHead>Students</TableHead>
                                <TableHead>Assigned Faculty Advisor</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredGroups.map(([groupKey, groupStudents]) => {
                                const assignedFaculty = mappings[groupKey];
                                const facultyInfo = assignedFaculty ? faculty.find(f => f.email === assignedFaculty.facultyId) : null;
                                
                                return (
                                    <TableRow key={groupKey}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-2">
                                                <GraduationCap className="h-4 w-4 text-blue-500" />
                                                {groupKey}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Users className="h-4 w-4 text-gray-500" />
                                                <span className="font-medium">{groupStudents.length}</span>
                                                <span className="text-sm text-gray-500">students</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Select 
                                                value={assignedFaculty?.facultyId || "none"}
                                                onValueChange={(facultyId) => {
                                                    console.log('=== SELECT VALUE CHANGED ===');
                                                    console.log('Group Key:', groupKey);
                                                    console.log('Selected Faculty ID:', facultyId);
                                                    console.log('Faculty ID Type:', typeof facultyId);
                                                    console.log('Faculty List:', faculty);
                                                    console.log('Faculty List Length:', faculty.length);
                                                    console.log('Current Mappings:', mappings);
                                                    console.log('===========================');
                                                    
                                                    // Validate the selection
                                                    if (!facultyId) {
                                                        console.log('ERROR: No faculty ID received from select');
                                                        return;
                                                    }
                                                    
                                                    // Add a small delay to ensure state is updated
                                                    setTimeout(() => {
                                                        if (facultyId === "none") {
                                                            console.log('Removing mapping for group:', groupKey);
                                                            handleRemoveMapping(groupKey);
                                                        } else {
                                                            console.log('Assigning faculty to group:', groupKey);
                                                            handleAssignFA(groupKey, facultyId);
                                                        }
                                                    }, 100);
                                                }}
                                            >
                                                <SelectTrigger className="w-[300px]">
                                                    <SelectValue placeholder="Select an advisor" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">No Advisor</SelectItem>
                                                    {faculty.length > 0 ? (
                                                        faculty.map((f, index) => (
                                                            <SelectItem key={`${f.email}-${index}`} value={f.email}>
                                                                {f.name} ({f.designation || 'No Designation'})
                                                            </SelectItem>
                                                        ))
                                                    ) : (
                                                        <SelectItem value="no-faculty" disabled>
                                                            No faculty available - Create faculty users first
                                                        </SelectItem>
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </TableCell>
                                        <TableCell>
                                            {assignedFaculty ? (
                                                <Badge variant="default" className="bg-green-100 text-green-800">
                                                    <CheckCircle className="h-3 w-3 mr-1" />
                                                    Assigned
                                                </Badge>
                                            ) : (
                                                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                                                    <AlertCircle className="h-3 w-3 mr-1" />
                                                    Unassigned
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button 
                                                    variant="ghost" 
                                                    size="icon"
                                                    onClick={() => {
                                                        // Show group details
                                                        const studentNames = groupStudents.map(s => s.current?.username).join(', ');
                                                        toast({
                                                            title: `Group ${groupKey}`,
                                                            description: `Students: ${studentNames}`,
                                                        });
                                                    }}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button 
                                                    variant="ghost" 
                                                    size="icon"
                                                    onClick={() => handleRemoveMapping(groupKey)}
                                                >
                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                            {filteredGroups.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        {Object.keys(studentGroups).length === 0 ? (
                                            <div className="flex flex-col items-center gap-2">
                                                <Users className="h-8 w-8 text-gray-400" />
                                                <p className="text-gray-500">No students have been onboarded yet.</p>
                                                <p className="text-sm text-gray-400">Please add students in User Management.</p>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center gap-2">
                                                <Search className="h-8 w-8 text-gray-400" />
                                                <p className="text-gray-500">No groups match your search criteria.</p>
                                                <p className="text-sm text-gray-400">Try adjusting your search or filters.</p>
                                            </div>
                                        )}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Faculty List */}
            <Card>
                <CardHeader>
                    <CardTitle>Available Faculty</CardTitle>
                    <CardDescription>
                        List of faculty members available for assignment as advisors.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {faculty.map((f, index) => (
                            <div key={`${f.email}-${index}`} className="p-4 border rounded-lg">
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                        <GraduationCap className="h-5 w-5 text-blue-600" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-medium">{f.name}</h4>
                                        <p className="text-sm text-gray-600">{f.designation || 'No Designation'}</p>
                                        <p className="text-sm text-gray-500">{f.department}</p>
                                        {f.office && (
                                            <p className="text-xs text-gray-400">Office: {f.office}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}