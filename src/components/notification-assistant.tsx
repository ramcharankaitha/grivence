
"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X, Bell } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { getNotificationsForUser, markNotificationAsRead } from "@/lib/storage";
import type { NotificationItem } from "@/lib/data";
import { cn } from "@/lib/utils";

export function NotificationAssistant() {
    const [latestNotification, setLatestNotification] = useState<NotificationItem | null>(null);
    const [isVisible, setIsVisible] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        const userEmail = localStorage.getItem("userEmail");
        if (userEmail) {
            const notifications = getNotificationsForUser(userEmail);
            const unread = notifications.find(n => !n.read);
            if (unread) {
                setLatestNotification(unread);
                 // Use a timeout to make the entrance less jarring
                setTimeout(() => setIsVisible(true), 500);
            } else {
                setIsVisible(false);
                setLatestNotification(null);
            }
        }
    }, [pathname, isVisible]); // Re-check on nav change or when visibility changes

    const handleDismiss = () => {
        if (latestNotification) {
            markNotificationAsRead(latestNotification.id);
        }
        setIsVisible(false);
    };

    if (!isVisible || !latestNotification) {
        return null;
    }

    return (
        <div className={cn(
            "fixed bottom-6 right-6 z-50 w-80 animate-in fade-in-50 duration-500",
            !isVisible && "animate-out fade-out-50"
        )}>
            <Card className="shadow-2xl border-primary/20">
                <CardHeader className="flex-row items-start gap-3 space-y-0 p-4">
                    <div className="p-2 bg-primary/20 rounded-full mt-1">
                        <Bell className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                         <CardTitle className="text-base">New Notification</CardTitle>
                         <CardDescription className="text-xs">From: {latestNotification.senderName || "System"}</CardDescription>
                    </div>
                     <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={handleDismiss}>
                        <X className="h-4 w-4" />
                    </Button>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                   <p className="text-sm">{latestNotification.message}</p>
                </CardContent>
            </Card>
        </div>
    )
}
