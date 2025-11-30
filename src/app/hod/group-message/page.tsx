

"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Send, Upload } from "lucide-react";
import { getUserByEmail, saveNotification } from "@/lib/storage";
import { useState, useEffect } from "react";
import type { User } from "@/lib/data";

const messageSchema = z.object({
  message: z.string().min(10, "Message must be at least 10 characters long."),
  targetType: z.enum(["all_students", "all_faculty", "batch", "section"]),
  targetValue: z.string().optional(),
  attachment: z.any().optional(),
}).refine(data => {
  if (data.targetType === 'batch' || data.targetType === 'section') {
      return !!data.targetValue;
  }
  return true;
}, {
  message: "Please specify a target value for batch or section.",
  path: ["targetValue"],
});

export default function GroupMessagePage() {
  const { toast } = useToast();
  const [attachmentName, setAttachmentName] = useState("");
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
      const email = localStorage.getItem('userEmail');
      if(email) {
          setCurrentUser(getUserByEmail(email));
      }
  }, [])

  const form = useForm<z.infer<typeof messageSchema>>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      message: "",
      targetType: "all_students",
      targetValue: "",
      attachment: null,
    },
  });
  
  const targetType = form.watch("targetType");

  function onSubmit(values: z.infer<typeof messageSchema>) {
    // In a real app, department would be derived from HOD's profile
    const department = "cse"; 

    let notification: any = { 
        message: values.message,
        targetDepartment: department,
        senderName: currentUser?.name || 'Head of Department'
    };

    switch(values.targetType) {
        case 'all_faculty':
            notification.targetRole = 'faculty';
            break;
        case 'all_students':
             notification.targetRole = 'student';
            break;
        case 'batch':
            notification.targetBatch = values.targetValue;
            notification.targetRole = 'student';
            break;
        case 'section':
             notification.targetSection = values.targetValue;
             notification.targetRole = 'student';
            break;
    }

    // This is a simulation. A real app would handle the attachment upload
    if (values.attachment) {
        notification.message += ` [Attachment: ${attachmentName}]`;
    }

    saveNotification(notification);

    toast({
      title: "Message Sent!",
      description: "The group message has been dispatched as a notification.",
    });
    form.reset();
    setAttachmentName("");
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileDataUrl = e.target?.result as string;
        form.setValue("attachment", fileDataUrl);
        setAttachmentName(file.name);
      };
      reader.readAsDataURL(file);
    } else {
        form.setValue("attachment", null);
        setAttachmentName("");
    }
  };

  const renderTargetValueInput = () => {
    if (targetType === 'batch' || targetType === 'section') {
        return (
            <FormField
                control={form.control}
                name="targetValue"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>{targetType === 'batch' ? 'Batch (Year)' : 'Section'}</FormLabel>
                        <FormControl>
                            <Input placeholder={targetType === 'batch' ? "e.g., 2021" : "e.g., A1"} {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        );
    }
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Group Message</h1>
        <p className="text-muted-foreground">
          Send a message to specific groups within your department.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Compose Message</CardTitle>
          <CardDescription>
            The message will be sent as a notification to the selected group.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter your message here..."
                        className="min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid md:grid-cols-2 gap-8">
                <FormField
                    control={form.control}
                    name="targetType"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Target Group</FormLabel>
                            <Select onValueChange={(value) => {
                                field.onChange(value);
                                form.setValue('targetValue', ''); // Reset target value on type change
                            }} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select target group" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="all_students">All Students in Department</SelectItem>
                                    <SelectItem value="all_faculty">All Faculty in Department</SelectItem>
                                    <SelectItem value="batch">Specific Batch</SelectItem>
                                    <SelectItem value="section">Specific Section</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                
                {renderTargetValueInput()}

              </div>

               <FormField
                control={form.control}
                name="attachment"
                render={() => (
                    <FormItem>
                    <FormLabel>Attachment (Optional)</FormLabel>
                    <FormControl>
                        <label className="relative flex items-center gap-2 cursor-pointer h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                            <Upload className="h-4 w-4 text-muted-foreground" />
                            <span className={attachmentName ? "text-foreground" : "text-muted-foreground"}>
                                {attachmentName || "Choose a file"}
                            </span>
                            <Input 
                                type="file" 
                                accept="*" 
                                onChange={handleFileChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                        </label>
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />

              <Button type="submit">
                <Send className="mr-2 h-4 w-4" />
                Send Group Message
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
