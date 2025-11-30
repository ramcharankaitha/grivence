
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { getUserById, saveUser } from "@/lib/storage";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { User } from "@/lib/data";

export default function ChangePasswordPage() {
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        const userEmail = localStorage.getItem('userEmail');
        if (userEmail) {
            // Fetch user by email to get their full data, including userId
            const user = getUserByEmail(userEmail);
            setCurrentUser(user);
        } else {
            router.push('/login');
        }
    }, [router]);

    const handleChangePassword = () => {
        if (!currentUser) return;

        if (currentUser.password !== oldPassword) {
            toast({ variant: "destructive", title: "Error", description: "Old password does not match."});
            return;
        }

        if (newPassword !== confirmPassword) {
            toast({ variant: "destructive", title: "Error", description: "New passwords do not match."});
            return;
        }

        if (newPassword.length < 3) {
            toast({ variant: "destructive", title: "Error", description: "Password must be at least 3 characters."});
            return;
        }

        saveUser({ ...currentUser, password: newPassword });

        toast({ title: "Success", description: "Your password has been changed successfully." });
        router.push('/profile');
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline">Change Password</h1>
                <p className="text-muted-foreground">Update your password for security.</p>
            </div>
            <Card className="max-w-lg mx-auto">
                <CardHeader>
                    <CardTitle>Set New Password</CardTitle>
                    <CardDescription>Enter your old password and a new one below.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="oldPassword">Old Password</Label>
                        <Input id="oldPassword" type="password" value={oldPassword} onChange={e => setOldPassword(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="newPassword">New Password</Label>
                        <Input id="newPassword" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirm New Password</Label>
                        <Input id="confirmPassword" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                    </div>
                     <Button onClick={handleChangePassword} className="w-full">
                        <KeyRound className="mr-2 h-4 w-4" />
                        Update Password
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}
