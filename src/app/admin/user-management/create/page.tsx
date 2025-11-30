
"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CreateStudentForm } from "../create-student-form"
import { CreateStaffForm } from "../create-staff-form"
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, UserPlus, GraduationCap, Briefcase } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import EnvTest from "@/components/env-test";
import SupabaseTest from "@/components/supabase-test";


export default function CreateUserPage() {
  return (
    <div className="space-y-6">
        <Button asChild variant="outline">
            <Link href="/admin/user-management">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to User Management
            </Link>
        </Button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <EnvTest />
          <SupabaseTest />
        </div>
        
        <Card>
            <CardHeader>
                <CardTitle>Create New User Account</CardTitle>
                <CardDescription>
                Select a user type below to onboard a new user into the system.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
                 <Tabs defaultValue="student">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="student">
                            <GraduationCap className="mr-2 h-4 w-4" />
                            Create Student
                        </TabsTrigger>
                        <TabsTrigger value="staff">
                            <Briefcase className="mr-2 h-4 w-4" />
                            Create Staff
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value="student" className="pt-6">
                        <CreateStudentForm />
                    </TabsContent>
                    <TabsContent value="staff" className="pt-6">
                        <CreateStaffForm />
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    </div>
  )
}
