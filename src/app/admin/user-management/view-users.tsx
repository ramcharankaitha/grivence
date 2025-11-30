
"use client"

import { useEffect, useState, useMemo } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useSupabase } from "@/hooks/use-supabase"
import { saveUser, saveStudent, saveStaff, deleteUser } from "@/lib/storage"
import type { Student, Staff, User, Role, StudentProfile, StaffProfile, Versioned } from "@/lib/data"
import { Button } from "@/components/ui/button"
import { Edit, Trash2, ShieldOff, History, User as UserIcon } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ScrollArea } from "@/components/ui/scroll-area"

const roles: Role[] = ["student", "faculty", "developer", "admin", "auditor", "hod", "dean", "certification_officer"];

function HoldUserModal({ user, onUpdate }: { user: User; onUpdate: (user: User) => void }) {
    const [isOnHold, setIsOnHold] = useState(user.onHold || false);
    const [holdReason, setHoldReason] = useState(user.holdReason || "");
    const { toast } = useToast();

    const handleSave = () => {
        const updatedUser = {
            ...user,
            onHold: isOnHold,
            holdReason: isOnHold ? holdReason : "",
        };
        // Note: This would need to be updated to use Supabase in a real implementation
        // For now, we'll keep the localStorage approach for the hold status
        saveUser(updatedUser);
        onUpdate(updatedUser);
        toast({
            title: "User Hold Status Updated",
            description: `${user.name} is now ${isOnHold ? 'on hold' : 'active'}.`,
        });
    };

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Update Hold Status for: {user.name}</DialogTitle>
                <DialogDescription>
                    Place a user on hold to temporarily prevent them from logging in.
                </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                 <div className="flex items-center space-x-2">
                    <Switch
                        id="onHoldSwitch"
                        checked={isOnHold}
                        onCheckedChange={setIsOnHold}
                    />
                    <Label htmlFor="onHoldSwitch">Place user on hold</Label>
                </div>
                {isOnHold && (
                    <div className="space-y-2">
                        <Label htmlFor="holdReason">Reason for Hold</Label>
                        <Textarea
                            id="holdReason"
                            placeholder="e.g., Pending fee payment, document verification required."
                            value={holdReason}
                            onChange={(e) => setHoldReason(e.target.value)}
                        />
                    </div>
                )}
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" onClick={handleSave}>Save Changes</Button>
                </DialogClose>
            </DialogFooter>
        </DialogContent>
    );
}

// A new combined User type for the unified table
type CombinedUser = User & {
    studentProfile?: Versioned<StudentProfile>;
    staffProfile?: Versioned<StaffProfile>;
};

function EditUserModal({ user, onUpdate }: { user: CombinedUser; onUpdate: (user: User) => void }) {
    const [activeTab, setActiveTab] = useState("account");
    const [editedUser, setEditedUser] = useState<CombinedUser>(user);
    const { toast } = useToast();

    const handleSave = () => {
        // Save the core user details
        saveUser(editedUser);

        // Save the profile details with versioning
        if (editedUser.role === 'student' && editedUser.studentProfile) {
            saveStudent(editedUser.studentProfile);
        } else if (editedUser.staffProfile) {
            saveStaff(editedUser.staffProfile);
        }

        onUpdate(editedUser);
        toast({
            title: "User Updated",
            description: `Details for ${editedUser.name} have been saved.`,
        });
    };
    
    const handleProfileChange = (field: keyof StudentProfile | keyof StaffProfile, value: any) => {
        if (editedUser.role === 'student' && editedUser.studentProfile) {
            setEditedUser(prev => ({
                ...prev,
                studentProfile: {
                    ...prev.studentProfile!,
                    current: { ...prev.studentProfile!.current, [field]: value }
                }
            }));
        } else if (editedUser.staffProfile) {
             setEditedUser(prev => ({
                ...prev,
                staffProfile: {
                    ...prev.staffProfile!,
                    current: { ...prev.staffProfile!.current, [field]: value }
                }
            }));
        }
    }


    const renderStudentFields = () => {
        const profile = editedUser.studentProfile?.current;
        if (!profile) return null;
        return (
             <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-1"><Label>Reg. No.</Label><Input value={profile.regNo} onChange={e => handleProfileChange('regNo', e.target.value)} /></div>
                <div className="space-y-1"><Label>Department</Label><Input value={profile.department} onChange={e => handleProfileChange('department', e.target.value)} /></div>
                <div className="space-y-1"><Label>Section</Label><Input value={profile.section} onChange={e => handleProfileChange('section', e.target.value)} /></div>
                <div className="space-y-1"><Label>Batch</Label><Input value={profile.batch} onChange={e => handleProfileChange('batch', e.target.value)} /></div>
                <div className="space-y-1"><Label>Phone</Label><Input value={profile.phone} onChange={e => handleProfileChange('phone', e.target.value)} /></div>
                <div className="space-y-1"><Label>D.O.B</Label><Input type="date" value={profile.dob} onChange={e => handleProfileChange('dob', e.target.value)} /></div>
                <div className="space-y-1 col-span-full"><Label>Address</Label><Input value={profile.address} onChange={e => handleProfileChange('address', e.target.value)} /></div>
                <div className="space-y-1 col-span-full"><Label>Photo URL</Label><Input value={profile.photoUrl} onChange={e => handleProfileChange('photoUrl', e.target.value)} /></div>
                 <div className="space-y-2">
                    <Label>Gender</Label>
                    <RadioGroup value={profile.gender} onValueChange={value => handleProfileChange('gender', value)} className="flex items-center space-x-4 pt-1">
                        <div className="flex items-center space-x-2"><RadioGroupItem value="male" id="g-male" /><Label htmlFor="g-male" className="font-normal">Male</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="female" id="g-female" /><Label htmlFor="g-female" className="font-normal">Female</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="other" id="g-other" /><Label htmlFor="g-other" className="font-normal">Other</Label></div>
                    </RadioGroup>
                </div>
                 <div className="space-y-2">
                    <Label>Residence</Label>
                     <RadioGroup value={profile.residence} onValueChange={value => handleProfileChange('residence', value)} className="flex items-center space-x-4 pt-1">
                        <div className="flex items-center space-x-2"><RadioGroupItem value="hosteler" id="res-hosteler" /><Label htmlFor="res-hosteler" className="font-normal">Hosteler</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="dayscholar" id="res-dayscholar" /><Label htmlFor="res-dayscholar" className="font-normal">Day Scholar</Label></div>
                    </RadioGroup>
                </div>
             </div>
        )
    };
    
    const renderStaffFields = () => {
        const profile = editedUser.staffProfile?.current;
        if (!profile) return null;
        return (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-1"><Label>Emp. Code</Label><Input value={profile.empCode} onChange={e => handleProfileChange('empCode', e.target.value)} /></div>
                <div className="space-y-1"><Label>Designation</Label><Input value={profile.designation} onChange={e => handleProfileChange('designation', e.target.value)} /></div>
                <div className="space-y-1"><Label>Department</Label><Input value={profile.department} onChange={e => handleProfileChange('department', e.target.value)} /></div>
                <div className="space-y-1"><Label>School</Label><Input value={profile.school} onChange={e => handleProfileChange('school', e.target.value)} /></div>
                <div className="space-y-1"><Label>Phone</Label><Input value={profile.phone} onChange={e => handleProfileChange('phone', e.target.value)} /></div>
                <div className="space-y-1"><Label>D.O.B</Label><Input type="date" value={profile.dob} onChange={e => handleProfileChange('dob', e.target.value)} /></div>
                <div className="space-y-1 col-span-full"><Label>Photo URL</Label><Input value={profile.photoUrl} onChange={e => handleProfileChange('photoUrl', e.target.value)} /></div>
                 <div className="space-y-2">
                    <Label>Gender</Label>
                    <RadioGroup value={profile.gender} onValueChange={value => handleProfileChange('gender', value)} className="flex items-center space-x-4 pt-1">
                        <div className="flex items-center space-x-2"><RadioGroupItem value="male" id="g-male-staff" /><Label htmlFor="g-male-staff" className="font-normal">Male</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="female" id="g-female-staff" /><Label htmlFor="g-female-staff" className="font-normal">Female</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="other" id="g-other-staff" /><Label htmlFor="g-other-staff" className="font-normal">Other</Label></div>
                    </RadioGroup>
                </div>
                 <div className="space-y-2">
                    <Label>Accommodation</Label>
                     <RadioGroup value={profile.accommodation} onValueChange={value => handleProfileChange('accommodation', value)} className="flex items-center space-x-4 pt-1">
                        <div className="flex items-center space-x-2"><RadioGroupItem value="quaters" id="acc-quaters" /><Label htmlFor="acc-quaters" className="font-normal">University Quaters</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="outside" id="acc-outside" /><Label htmlFor="acc-outside" className="font-normal">Outside</Label></div>
                    </RadioGroup>
                </div>
             </div>
        )
    }
    
    const renderHistoryTab = () => {
        const versions = user.role === 'student' ? user.studentProfile?.versions : user.staffProfile?.versions;
        if (!versions || versions.length === 0) {
            return <p className="text-sm text-muted-foreground p-4 text-center">No edit history found for this profile.</p>;
        }
        return (
            <div className="space-y-4">
                {versions.map((version, index) => (
                    <div key={index} className="p-3 border rounded-md">
                        <p className="text-sm font-semibold">Change made on: {new Date(version.timestamp).toLocaleString()}</p>
                        <pre className="text-xs bg-muted p-2 rounded-md mt-2 max-h-48 overflow-auto">{JSON.stringify(version.data, null, 2)}</pre>
                    </div>
                ))}
            </div>
        )
    }

    const renderProfileFields = () => {
        if (editedUser.studentProfile) {
            return renderStudentFields();
        } else if (editedUser.staffProfile) {
            return renderStaffFields();
        }
        return <p className="text-sm text-muted-foreground p-4 text-center">No detailed profile exists for this user.</p>;
    };


    return (
        <DialogContent className="max-w-4xl">
            <DialogHeader>
                <DialogTitle>Edit User: {user.name}</DialogTitle>
                <DialogDescription>
                    Modify user details below. Changes are versioned and saved.
                </DialogDescription>
            </DialogHeader>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                    <TabsTrigger value="account">Account</TabsTrigger>
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                    <TabsTrigger value="history">Edit History</TabsTrigger>
                </TabsList>
                <TabsContent value="account">
                    <ScrollArea className="h-[50vh]">
                    <div className="space-y-4 p-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" value={editedUser.name} onChange={(e) => setEditedUser({ ...editedUser, name: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" value={editedUser.email} disabled />
                        </div>
                        <div className="space-y-2">
                            <Label>Allowed Roles</Label>
                            <div className="grid grid-cols-3 gap-2">
                            {roles.map((role) => (
                                <div key={role} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`role-${role}`}
                                        checked={editedUser.allowedRoles?.includes(role)}
                                        onCheckedChange={(checked) => {
                                            const newRoles = checked
                                                ? [...(editedUser.allowedRoles || []), role]
                                                : editedUser.allowedRoles?.filter((r) => r !== role);
                                            setEditedUser({ ...editedUser, allowedRoles: newRoles });
                                        }}
                                    />
                                    <Label htmlFor={`role-${role}`} className="font-normal capitalize">{role.replace(/_/g, ' ')}</Label>
                                </div>
                            ))}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Default Role</Label>
                            <Select value={editedUser.defaultRole} onValueChange={(value) => setEditedUser({ ...editedUser, defaultRole: value as any })}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a default role" />
                                </SelectTrigger>
                                <SelectContent>
                                    {editedUser.allowedRoles?.map(role => (
                                        <SelectItem key={role} value={role} className="capitalize">{role.replace(/_/g, ' ')}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    </ScrollArea>
                </TabsContent>
                 <TabsContent value="profile">
                    <ScrollArea className="h-[50vh]">
                        <div className="space-y-4 p-4">
                           {renderProfileFields()}
                        </div>
                    </ScrollArea>
                </TabsContent>
                 <TabsContent value="history">
                    <ScrollArea className="h-[50vh]">
                       <div className="p-4">
                         {renderHistoryTab()}
                       </div>
                    </ScrollArea>
                </TabsContent>
            </Tabs>
            <DialogFooter className="border-t pt-4">
                <DialogClose asChild>
                    <Button type="button" onClick={handleSave}>Save Changes</Button>
                </DialogClose>
            </DialogFooter>
        </DialogContent>
    );
}


export function ViewUsers() {
    const [users, setUsers] = useState<User[]>([]);
    const [students, setStudents] = useState<Versioned<StudentProfile>[]>([]);
    const [staff, setStaff] = useState<Versioned<StaffProfile>[]>([]);
    const { toast } = useToast();
    const { storageFunctions, isLoading: supabaseLoading } = useSupabase();

    const fetchData = async () => {
        if (!storageFunctions) return;
        
        try {
            const [usersData, studentsData, staffData] = await Promise.all([
                storageFunctions.getAllUsers(),
                storageFunctions.getAllStudents(),
                storageFunctions.getAllStaff()
            ]);
            
            setUsers(usersData || []);
            setStudents(studentsData || []);
            setStaff(staffData || []);
        } catch (error) {
            console.error('Error fetching data:', error);
            toast({
                title: "Error",
                description: "Failed to fetch user data. Please try again.",
                variant: "destructive",
            });
        }
    };

    useEffect(() => {
        if (storageFunctions) {
            fetchData();
        }
    }, [storageFunctions]);

    const combinedUsers: CombinedUser[] = useMemo(() => {
        const studentMap = new Map(students.map(s => [s.email, s]));
        const staffMap = new Map(staff.map(s => [s.email, s]));

        return users.map(user => ({
            ...user,
            studentProfile: studentMap.get(user.email),
            staffProfile: staffMap.get(user.email),
        }));
    }, [users, students, staff]);

    const handleUserUpdate = (updatedUser: User) => {
        setUsers(prevUsers => prevUsers.map(u => u.email === updatedUser.email ? updatedUser : u));
        fetchData(); // Refetch all data to ensure consistency
    };

    const handleUserDelete = (userToDelete: User) => {
        deleteUser(userToDelete.email);
        setUsers(prevUsers => prevUsers.filter(u => u.email !== userToDelete.email));
        toast({
            title: "User Deleted",
            description: `The user ${userToDelete.name} has been removed.`,
            variant: "destructive"
        });
    };

    if (users.length === 0) {
        return <p className="text-sm text-muted-foreground p-4 text-center">No user accounts found.</p>;
    }

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role-Specific ID</TableHead>
                    <TableHead>Default Role</TableHead>
                    <TableHead>Allowed Roles</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {combinedUsers.map(user => {
                    const avatarFallback = user.name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
                    const isDeletable = user.role !== 'developer'; // Prevent developer from being deleted
                    const profile = user.role === 'student' ? user.studentProfile?.current : user.staffProfile?.current;

                    return (
                        <TableRow key={user.email} className={user.onHold ? 'bg-yellow-50 dark:bg-yellow-900/20' : ''}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={profile?.photoUrl || `https://placehold.co/40x40.png?text=${avatarFallback}`} data-ai-hint="person portrait" />
                                        <AvatarFallback>{avatarFallback}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-medium">{user.name}</p>
                                        <p className="text-xs text-muted-foreground">{user.email}</p>
                                        {user.onHold && <Badge variant="destructive" className="mt-1">On Hold</Badge>}
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>
                                {profile && 'regNo' in profile && <span className="font-mono text-xs">{profile.regNo}</span>}
                                {profile && 'empCode' in profile && <span className="font-mono text-xs">{profile.empCode}</span>}
                                {!profile && <span className="text-xs text-muted-foreground">N/A</span>}
                            </TableCell>
                            <TableCell className="capitalize">{user.defaultRole?.replace(/_/g, ' ')}</TableCell>
                            <TableCell>
                                <div className="flex flex-wrap gap-1">
                                    {user.allowedRoles?.map(role => <Badge key={role} variant="outline" className="capitalize">{role.replace(/_/g, ' ')}</Badge>)}
                                </div>
                            </TableCell>
                            <TableCell className="text-right space-x-1">
                                <Dialog>
                                    <DialogTrigger asChild>
                                        <Button variant="ghost" size="icon">
                                            <ShieldOff className="h-4 w-4" />
                                        </Button>
                                    </DialogTrigger>
                                    <HoldUserModal user={user} onUpdate={handleUserUpdate} />
                                </Dialog>

                                <Dialog>
                                    <DialogTrigger asChild>
                                        <Button variant="ghost" size="icon">
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                    </DialogTrigger>
                                    <EditUserModal user={user} onUpdate={handleUserUpdate} />
                                </Dialog>

                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" disabled={!isDeletable}>
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action cannot be undone. This will permanently delete the account for <span className="font-bold">{user.name}</span>.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleUserDelete(user)} className="bg-destructive hover:bg-destructive/90">Delete User</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </TableCell>
                        </TableRow>
                    )
                })}
            </TableBody>
        </Table>
    );
}
