
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FilePlus, MessageSquare, AlertOctagon, Briefcase } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const serviceOptions = [
  {
    title: "Service Request",
    description: "Submit a request for leave, certificates, or on-duty tasks.",
    icon: Briefcase,
    href: "/requests/new",
  },
  {
    title: "Feedback",
    description: "Provide feedback on courses, infrastructure, or faculty.",
    icon: MessageSquare,
    href: "/feedback",
  },
  {
    title: "Grievance",
    description: "Lodge a confidential grievance for official review.",
    icon: AlertOctagon,
    href: "/grievance",
  }
];

export function QuickActions() {
    const [userRole, setUserRole] = useState<string | null>(null);

    useEffect(() => {
        const role = localStorage.getItem("userRole");
        setUserRole(role);
    }, []);

    // Only show quick actions for roles that can create requests
    if (userRole !== 'student' && userRole !== 'faculty') {
        return null;
    }

  return (
    <Card>
        <CardHeader>
            <CardTitle className="font-headline">Quick Actions</CardTitle>
            <CardDescription>Start a new request from the options below.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {serviceOptions.map((option) => (
                <div key={option.title} className="flex flex-col items-start gap-4 p-4 border rounded-lg bg-card hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary/10 text-primary p-2 rounded-md">
                            <option.icon className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-semibold font-headline">{option.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground flex-grow">{option.description}</p>
                    <Button asChild variant="secondary" className="w-full">
                        <Link href={option.href}>
                            <FilePlus className="mr-2" />
                            Create New
                        </Link>
                    </Button>
                </div>
            ))}
        </CardContent>
    </Card>
  );
}
