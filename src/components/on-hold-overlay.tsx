
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LogOut, ShieldAlert } from "lucide-react";
import type { User } from "@/lib/data";
import { useRouter } from "next/navigation";

interface OnHoldOverlayProps {
  user: User;
}

function deleteCookie(name: string) {
    document.cookie = name + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
}


export function OnHoldOverlay({ user }: OnHoldOverlayProps) {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    localStorage.removeItem("userEmail");
    deleteCookie("userEmail");
    deleteCookie("userRole");
    router.push("/login");
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <Card className="w-full max-w-md text-center shadow-2xl">
        <CardHeader>
            <div className="mx-auto bg-destructive/10 text-destructive p-3 rounded-full w-fit">
                <ShieldAlert className="h-10 w-10" />
            </div>
          <CardTitle className="mt-4">Account On Hold</CardTitle>
          <CardDescription>
            Your account has been temporarily suspended.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted border rounded-md">
            <h4 className="font-semibold">Reason for Suspension:</h4>
            <p className="text-muted-foreground">{user.holdReason || "No reason provided."}</p>
          </div>
          <p className="text-sm text-muted-foreground">
            Please contact your faculty advisor or an administrator for more details on resolving this issue.
          </p>
          <Button onClick={handleLogout} className="w-full">
            <LogOut className="mr-2" />
            Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
