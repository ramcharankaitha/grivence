
"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Send, Trash2, Info } from "lucide-react";
import { getPublicNotifications, savePublicNotification, deletePublicNotification } from "@/lib/storage";
import type { PublicNotification } from "@/lib/data";

const announcementSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters long."),
  message: z.string().min(10, "Message must be at least 10 characters long."),
});

export default function PublicAnnouncementsPage() {
  const { toast } = useToast();
  const [announcements, setAnnouncements] = useState<PublicNotification[]>([]);
  const form = useForm<z.infer<typeof announcementSchema>>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: "",
      message: "",
    },
  });

  useEffect(() => {
    setAnnouncements(getPublicNotifications());
  }, []);

  function onSubmit(values: z.infer<typeof announcementSchema>) {
    savePublicNotification({
        title: values.title,
        message: values.message,
    });
    toast({
        title: "Announcement Published!",
        description: "The new announcement will now appear on the login page.",
    });
    form.reset();
    setAnnouncements(getPublicNotifications()); // Refresh the list
  }

  function handleDelete(id: string) {
    deletePublicNotification(id);
    toast({
        title: "Announcement Deleted",
        description: "The announcement has been removed from the login page.",
        variant: "destructive"
    });
     setAnnouncements(getPublicNotifications()); // Refresh the list
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Public Announcements</h1>
        <p className="text-muted-foreground">
          Manage the "Latest Updates" content displayed on the login page.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <Card>
            <CardHeader>
            <CardTitle>Create New Announcement</CardTitle>
            <CardDescription>
                Compose and publish a new update for the login page.
            </CardDescription>
            </CardHeader>
            <CardContent>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Campus Maintenance" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Message</FormLabel>
                        <FormControl>
                        <Textarea
                            placeholder="Enter the full announcement message here..."
                            className="min-h-[120px]"
                            {...field}
                        />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />

                <Button type="submit">
                    <Send className="mr-2 h-4 w-4" />
                    Publish Announcement
                </Button>
                </form>
            </Form>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
            <CardTitle>Published Announcements</CardTitle>
            <CardDescription>
                A list of all active announcements.
            </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {announcements.length > 0 ? announcements.map(notif => (
                    <div key={notif.id} className="border p-4 rounded-lg flex items-start gap-4">
                        <Info className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
                        <div className="flex-grow">
                            <h3 className="font-semibold">{notif.title}</h3>
                            <p className="text-sm text-muted-foreground">{notif.message}</p>
                            <p className="text-xs text-muted-foreground mt-2">{new Date(notif.createdAt).toLocaleString()}</p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(notif.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                    </div>
                )) : (
                    <p className="text-center py-10 text-muted-foreground">No announcements have been published yet.</p>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
