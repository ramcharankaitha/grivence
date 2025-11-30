

"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { NotificationItem } from "@/lib/data"
import { getNotificationsForUser } from "@/lib/storage";
import { cn } from "@/lib/utils"
import { Bell, FileText, CheckCircle, XCircle, UserX, ShieldQuestion, Clock, Send } from "lucide-react";
import type { LucideIcon } from "lucide-react";

// Helper to get an icon for a notification type
const getIcon = (type: NotificationItem['type']): LucideIcon => {
    switch (type) {
        case 'request_approved': return CheckCircle;
        case 'request_rejected': return XCircle;
        case 'request_pending': return Clock;
        case 'new_request_for_you': return Send;
        case 'policy_update': return FileText;
        case 'security_report': return UserX;
        case 'security_resolved': return ShieldQuestion;
        case 'general':
        default:
            return Bell;
    }
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const userEmail = localStorage.getItem("userEmail");
    if (userEmail) {
      // In a real app with full user profiles, we'd also pass batch, dept etc.
      setNotifications(getNotificationsForUser(userEmail));
    }
  }, []);

  if (!isClient) {
    return null; // Avoid rendering on the server
  }
  
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Notification Center</h1>
        <p className="text-muted-foreground">All your updates and alerts in one place.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Notifications</CardTitle>
          <CardDescription>
            {unreadCount > 0 ? `You have ${unreadCount} unread notifications.` : "You are all caught up."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {notifications.length > 0 ? (
                notifications.map((notification) => {
                  const Icon = getIcon(notification.type);
                  return (
                    <div
                      key={notification.id}
                      className={cn(
                        "flex items-start gap-4 p-4 rounded-lg border",
                        notification.read ? "bg-card" : "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800"
                      )}
                    >
                      <Icon className={cn("h-5 w-5 mt-1 flex-shrink-0", notification.read ? "text-muted-foreground" : "text-primary")} />
                      <div className="flex-1">
                        {notification.senderName && (
                            <p className="text-sm font-semibold text-foreground">{notification.senderName}</p>
                        )}
                        <p className={cn("text-sm", notification.read ? "text-muted-foreground" : "text-foreground")}>{notification.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">{new Date(notification.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                  )
                })
            ) : (
                <div className="text-center text-muted-foreground py-12">
                    <Bell className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium">No Notifications</h3>
                    <p className="mt-1 text-sm">You don't have any notifications yet.</p>
                </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
