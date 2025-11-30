
"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Activity, UserCheck, AlertTriangle, Inbox, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { getAllRequests } from "@/lib/storage";
import type { Workflow } from "@/app/developer/workflow-configurator";

export function DashboardStats() {
    const [userRole, setUserRole] = useState<string | null>(null);
    const [stats, setStats] = useState({
        total: 0,
        pendingApprovals: 0,
        myPending: 0,
        slaBreached: 0,
    });
    const [feedbackCount, setFeedbackCount] = useState(0);

    useEffect(() => {
        const role = localStorage.getItem("userRole");
        setUserRole(role);

        const allRequests = getAllRequests();
        const pendingRequests = allRequests.filter(r => r.status === 'Pending');
        
        // This would be filtered by current user in a real app
        const myPending = pendingRequests;

        // Fetch workflows to calculate SLA
        const storedWorkflows = JSON.parse(localStorage.getItem("appWorkflows") || "null");
        const defaultWorkflows: Workflow[] = [
            { id: 'leave', title: "Leave Request Workflow", steps: [], sla: 5 },
            { id: 'medical', title: "Medical Claim Workflow", steps: [], sla: 3 },
            { id: 'on-duty', title: "On-Duty Request Workflow", steps: [], sla: 2 },
            { id: 'certificate', title: "Certificate Request Workflow", steps: [], sla: 7 },
            { id: 'other', title: "Other Request Workflow", steps: [], sla: 7 }
        ];
        const workflows: Workflow[] = storedWorkflows || defaultWorkflows;
        const workflowMap = new Map(workflows.map(wf => [wf.id, wf.sla]));

        const now = new Date();
        const slaBreachedCount = pendingRequests.filter(req => {
            const slaDays = workflowMap.get(req.requestType) || 7; // Default to 7 days
            const createdAt = new Date(req.createdAt);
            const daysPending = (now.getTime() - createdAt.getTime()) / (1000 * 3600 * 24);
            return daysPending > slaDays;
        }).length;

        setStats({
            total: allRequests.length,
            pendingApprovals: pendingRequests.length,
            myPending: myPending.length,
            slaBreached: slaBreachedCount,
        });

        if (role === 'admin') {
            const feedback = JSON.parse(localStorage.getItem("adminSecurityFeedback") || "[]");
            setFeedbackCount(feedback.length);
        }
    }, []);

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium font-body">Total Requests</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stats.total}</div>
                    <p className="text-xs text-muted-foreground">All requests in the system</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium font-body">Pending Approvals</CardTitle>
                    <UserCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stats.pendingApprovals}</div>
                    <p className="text-xs text-muted-foreground">Across all users</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium font-body">SLA Breached</CardTitle>
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-destructive">{stats.slaBreached}</div>
                    <p className="text-xs text-muted-foreground">Pending requests past SLA</p>
                </CardContent>
            </Card>
             {userRole === 'admin' ? (
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium font-body">Security Feedback</CardTitle>
                        <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{feedbackCount}</div>
                        <p className="text-xs text-muted-foreground">New feedback items on resolved incidents</p>
                    </CardContent>
                </Card>
             ) : (
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium font-body">My Pending Requests</CardTitle>
                        <Inbox className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.myPending}</div>
                        <p className="text-xs text-muted-foreground">Awaiting action</p>
                    </CardContent>
                </Card>
             )}
        </div>
    );
}
