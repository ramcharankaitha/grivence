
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
import { Label } from "@/components/ui/label"

const studentFormSchema = z.object({
  name: z.string().min(3, "Username must be at least 3 characters."),
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  photoUrl: z.string().url("Please enter a valid URL.").optional().or(z.literal('')),
  regNo: z.string().min(1, "Registration number is required."),
  section: z.string().min(1, "Section is required."),
  department: z.string().min(1, "Department is required."),
  batch: z.string().min(4, "Batch year must be 4 digits.").max(4),
  residence: z.enum(["hosteler", "dayscholar"]),
  dob: z.string().min(1, "Date of birth is required."),
  address: z.string().min(10, "Address is required."),
  phone: z.string().min(10, "Phone number is required."),
  gender: z.enum(["male", "female", "other"]),
})

export function CreateStudentForm() {
  const { toast } = useToast()
  const { storageFunctions, isLoading: supabaseLoading } = useSupabase()

  const form = useForm<z.infer<typeof studentFormSchema>>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      photoUrl: "",
      regNo: "",
      section: "",
      department: "cse",
      batch: "",
      residence: "hosteler",
      dob: "",
      address: "",
      phone: "",
      gender: "male",
    },
  })

  async function onSubmit(values: z.infer<typeof studentFormSchema>) {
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
        role: 'student',
        defaultRole: 'student',
        allowedRoles: ['student']
      });

      // 2. Create the detailed student profile with versioning
      await storageFunctions.createStudent({
          email: values.email,
          current: {
              username: values.name,
              email: values.email,
              photoUrl: values.photoUrl,
              phone: values.phone,
              dob: values.dob,
              gender: values.gender,
              regNo: values.regNo,
              section: values.section,
              department: values.department,
              batch: values.batch,
              residence: values.residence,
              address: values.address,
          },
          versions: []
      });
      
      toast({
        title: "Student Created",
        description: `Account for ${values.name} has been created successfully.`,
      })
      form.reset()
    } catch (error) {
      console.error('Error creating student:', error);
      toast({
        title: "Error",
        description: "Failed to create student. Please try again.",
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
                  <Input placeholder="e.g., John Doe" {...field} />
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
                  <Input placeholder="student.name@netlink.edu" {...field} />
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
            name="regNo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Registration No.</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 21BCE0001" {...field} />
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
                    </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="section"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Section</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., A1" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="batch"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Batch (Year of Joining)</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 2021" {...field} />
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
                    <div className="flex items-center space-x-2"><RadioGroupItem value="male" id="g-male-student" /><Label htmlFor="g-male-student" className="font-normal">Male</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="female" id="g-female-student" /><Label htmlFor="g-female-student" className="font-normal">Female</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="other" id="g-other-student" /><Label htmlFor="g-other-student" className="font-normal">Other</Label></div>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
            <FormField
            control={form.control}
            name="residence"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>Residence</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex items-center space-x-4 pt-2"
                  >
                    <div className="flex items-center space-x-2"><RadioGroupItem value="hosteler" id="res-hosteler" /><Label htmlFor="res-hosteler" className="font-normal">Hosteler</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="dayscholar" id="res-dayscholar" /><Label htmlFor="res-dayscholar" className="font-normal">Day Scholar</Label></div>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
         <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Address</FormLabel>
                <FormControl>
                  <Input placeholder="123, Main St, City" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        <Button type="submit">
            <UserPlus className="mr-2 h-4 w-4" />
            Create Student
        </Button>
      </form>
    </Form>
  )
}
