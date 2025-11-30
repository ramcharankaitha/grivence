
"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useToast } from "@/hooks/use-toast"
import { UserPlus } from "lucide-react"
import { useSupabase } from "@/hooks/use-supabase"
import type { Role } from "@/lib/data"
import { Label } from "@/components/ui/label"

const staffFormSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters."),
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  role: z.enum(["faculty", "hod", "dean", "admin", "auditor", "certification_officer"], { required_error: "Please select a role." }),
  photoUrl: z.string().url("Please enter a valid URL.").optional().or(z.literal('')),
  empCode: z.string().min(1, "Employee code is required."),
  designation: z.string().min(1, "Designation is required."),
  department: z.string({ required_error: "Please select a department." }).min(1, "Department is required."),
  school: z.string().min(1, "School is required."),
  accommodation: z.enum(["quaters", "outside"]),
  dob: z.string().min(1, "Date of birth is required."),
  phone: z.string().min(10, "Phone number is required."),
  gender: z.enum(["male", "female", "other"]),
})

const staffRoles: Role[] = ["faculty", "hod", "dean", "admin", "auditor", "certification_officer"];

export function CreateStaffForm() {
  const { toast } = useToast()
  const { storageFunctions, isLoading: supabaseLoading } = useSupabase()

  const form = useForm<z.infer<typeof staffFormSchema>>({
    resolver: zodResolver(staffFormSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "faculty",
      photoUrl: "",
      empCode: "",
      designation: "",
      school: "School of Engineering",
      accommodation: "outside",
      dob: "",
      phone: "",
      gender: "male",
    },
  })

  async function onSubmit(values: z.infer<typeof staffFormSchema>) {
    console.log('=== FORM SUBMISSION DEBUG ===');
    console.log('storageFunctions:', storageFunctions);
    console.log('storageFunctions type:', typeof storageFunctions);
    console.log('Available functions:', storageFunctions ? Object.keys(storageFunctions) : 'No functions');
    console.log('createUser function:', storageFunctions?.createUser);
    console.log('createUser type:', typeof storageFunctions?.createUser);
    console.log('=============================');
    
    if (!storageFunctions) {
      toast({
        title: "Error",
        description: "Storage functions not available. Please try again.",
        variant: "destructive",
      });
      return;
    }

    try {
      // 1. Create the core user account for login
      await storageFunctions.createUser({
        name: values.name,
        userId: values.email, // Using email as the consistent userId
        email: values.email,
        password: values.password,
        role: values.role,
        defaultRole: values.role,
        allowedRoles: [values.role],
        department: values.department, // Save department to user object
      });

      // 2. Create the detailed staff profile
      await storageFunctions.createStaff({
          email: values.email,
          current: {
              name: values.name,
              photoUrl: values.photoUrl,
              phone: values.phone,
              dob: values.dob,
              gender: values.gender,
              empCode: values.empCode,
              designation: values.designation,
              department: values.department,
              school: values.school,
              accommodation: values.accommodation,
          },
          versions: []
      });
      
      toast({
        title: "Staff Created",
        description: `Account for ${values.name} has been created successfully.`,
      })
      form.reset()
    } catch (error) {
      console.error('Error creating staff member:', error);
      toast({
        title: "Error",
        description: "Failed to create staff member. Please try again.",
        variant: "destructive",
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Dr. Jane Doe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email ID</FormLabel>
                <FormControl>
                  <Input placeholder="staff@netlink.edu" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="********" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Role</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {staffRoles.map(r => (
                        <SelectItem key={r} value={r} className="capitalize">{r.replace(/_/g, ' ')}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="photoUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Photo URL (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="https://..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="empCode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Employee Code</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., F0123" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="designation"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Designation</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Professor" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="department"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Department</FormLabel>
                 <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Select Department" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        <SelectItem value="cse">Computer Science</SelectItem>
                        <SelectItem value="ece">Electronics</SelectItem>
                        <SelectItem value="mech">Mechanical</SelectItem>
                         <SelectItem value="admin">Administration</SelectItem>
                          <SelectItem value="accounts">Accounts</SelectItem>
                    </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="school"
            render={({ field }) => (
              <FormItem>
                <FormLabel>School / Office</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., School of Engineering" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone Number</FormLabel>
                <FormControl>
                  <Input placeholder="+91 1234567890" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="dob"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Date of Birth</FormLabel>
                    <FormControl>
                        <Input type="date" {...field} />
                    </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
            <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>Gender</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex items-center space-x-4 pt-2"
                  >
                    <div className="flex items-center space-x-2"><RadioGroupItem value="male" id="g-male-staff" /><Label htmlFor="g-male-staff" className="font-normal">Male</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="female" id="g-female-staff" /><Label htmlFor="g-female-staff" className="font-normal">Female</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="other" id="g-other-staff" /><Label htmlFor="g-other-staff" className="font-normal">Other</Label></div>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
            <FormField
            control={form.control}
            name="accommodation"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>Accommodation</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex items-center space-x-4 pt-2"
                  >
                     <div className="flex items-center space-x-2"><RadioGroupItem value="quaters" id="acc-quaters" /><Label htmlFor="acc-quaters" className="font-normal">University Quaters</Label></div>
                     <div className="flex items-center space-x-2"><RadioGroupItem value="outside" id="acc-outside" /><Label htmlFor="acc-outside" className="font-normal">Outside</Label></div>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button type="submit">
            <UserPlus className="mr-2 h-4 w-4" />
            Create Staff Member
        </Button>
      </form>
    </Form>
  )
}
