
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const LOCAL_STORAGE_KEYS = [
    'rsj_requests',
    'rsj_verification_log',
    'rsj_users',
    'rsj_notifications',
    'rsj_students',
    'rsj_staff',
    'rsj_login_history',
    'reportedIncidents',
    'rsj_feedback_surveys',
    'rsj_feedback_submissions',
    'rsj_faculty_mapping',
    'appWorkflows',
    'universityName',
    // Legacy keys (for migration debugging)
    'netlink_requests',
    'netlink_users',
    'netlink_students',
    'netlink_staff',
    'rsj_migration_completed',
];


export default function DatabaseViewerPage() {
    const [storageData, setStorageData] = useState<Record<string, any>>({});
    const { toast } = useToast();

    useEffect(() => {
        const data: Record<string, any> = {};
        LOCAL_STORAGE_KEYS.forEach(key => {
            const value = localStorage.getItem(key);
            if (value) {
                try {
                    data[key] = JSON.parse(value);
                } catch {
                    data[key] = value; // Store as string if not valid JSON
                }
            } else {
                data[key] = null;
            }
        });
        setStorageData(data);
    }, []);
    
    const handleClearStorage = () => {
        localStorage.clear();
        setStorageData({});
        toast({
            title: "Local Storage Cleared",
            description: "All application data has been wiped. Please refresh the page.",
            variant: "destructive"
        });
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline">Database Viewer</h1>
                <p className="text-muted-foreground">A raw view of the data stored in the browser's local storage.</p>
            </div>
            
            <Card className="bg-destructive/10 border-destructive">
                <CardHeader>
                    <CardTitle>Clear All Data</CardTitle>
                    <CardDescription>This action will wipe all data from local storage and cannot be undone. This is useful for resetting the application to its initial state.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button variant="destructive" onClick={handleClearStorage}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Clear Local Storage
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Local Storage Data</CardTitle>
                    <CardDescription>Expand each section to see the raw JSON data for each key.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        {Object.entries(storageData).map(([key, value]) => (
                            <AccordionItem value={key} key={key}>
                                <AccordionTrigger>{key}</AccordionTrigger>
                                <AccordionContent>
                                    <pre className="p-4 bg-muted rounded-md text-xs overflow-auto">
                                        {value ? JSON.stringify(value, null, 2) : "null"}
                                    </pre>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </CardContent>
            </Card>
        </div>
    )
}
