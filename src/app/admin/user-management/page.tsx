
"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ViewUsers } from "./view-users";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { UserPlus } from "lucide-react";

export default function UserManagementPage() {
  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-bold font-headline">User Management</h1>
            <p className="text-muted-foreground">View, and manage user accounts.</p>
        </div>
        <Button asChild>
            <Link href="/admin/user-management/create">
                <UserPlus className="mr-2 h-4 w-4" />
                Create New User
            </Link>
        </Button>
      </div>
       <Card>
        <CardHeader>
            <CardTitle>Registered Users</CardTitle>
            <CardDescription>
            A list of all users, onboarded students, and staff members in the system.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
            <ViewUsers />
        </CardContent>
        </Card>
    </div>
  )
}
