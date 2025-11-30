"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from 'next/navigation';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { AlertTriangle, Loader2, Upload } from "lucide-react";
import {
  saveGrievance,
  getUserByEmail,
  getStudentByEmail,
  getFacultyMappings,
  saveNotification,
  getStaffByEmail
} from "@/lib/storage";
import type { User, Student } from "@/lib/data";

const reportSchema = z.object({
  description: z.string().min(20, "Please provide a detailed description of the incident."),
  personInvolved: z.string().min(3, "Please enter the name of the person(s) involved."),
  isAnonymous: z.boolean(),
  evidence: z.any().optional(),
});

type ReportFormData = z.infer<typeof reportSchema>;

const reportTypes = {
  harassment: {
    title: "Report Harassment",
    description: "Submit a confidential report regarding harassment. Your identity can be kept anonymous.",
    severity: 'critical' as const,
    grievanceTypeName: 'Harassment Report',
  },
  posh: {
    title: "Report a POSH Incident",
    description: "Report a violation under the Prevention of Sexual Harassment (POSH) policy.",
    severity: 'critical' as const,
    grievanceTypeName: 'POSH Report',
  },
  ragging: {
    title: "Report Ragging",
    description: "Submit a confidential report regarding a ragging incident.",
    severity: 'critical' as const,
    grievanceTypeName: 'Ragging Report',
  },
  default: {
    title: "Lodge a Confidential Report",
    description: "Submit a confidential report. Your identity can be kept anonymous.",
    severity: 'high' as const,
    grievanceTypeName: 'Confidential Report',
  }
}

export default function GrievanceReportsPage() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [studentProfile, setStudentProfile] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [attachmentName, setAttachmentName] = useState("");

  const reportTypeKey = (searchParams.get('type') as keyof typeof reportTypes) || 'default';
  const reportDetails = reportTypes[reportTypeKey];

  useEffect(() => {
    try {
      const email = localStorage.getItem("userEmail");
      if (email) {
        const user = getUserByEmail(email);
        if (user) setCurrentUser(user);

        const student = getStudentByEmail(email);
        if (student) setStudentProfile(student);
      }
    } catch (err) {
      console.error("Failed to load user info from localStorage", err);
    }
  }, []);

  const form = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      description: "",
      personInvolved: "",
      isAnonymous: false,
    },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileDataUrl = e.target?.result as string;
        form.setValue("evidence", fileDataUrl);
        setAttachmentName(file.name);
      };
      reader.readAsDataURL(file);
    } else {
      form.setValue("evidence", null);
      setAttachmentName("");
    }
  };

  const onSubmit = (values: ReportFormData) => {
    if (!currentUser) {
      toast({ title: "Error", description: "User not found. Please log in again." });
      return;
    }

    setIsLoading(true);

    const grievanceData: any = {
      description: values.description,
      personInvolved: values.personInvolved,
    };
    if (values.evidence) grievanceData.evidence = attachmentName;

    const grievanceId = `GRV-${Date.now()}`;
    saveGrievance({
      id: grievanceId,
      userId: values.isAnonymous ? undefined : currentUser.email,
      userName: values.isAnonymous ? 'Anonymous' : currentUser.name,
      grievanceTypeId: reportTypeKey,
      grievanceTypeName: reportDetails.grievanceTypeName,
      severity: reportDetails.severity,
      status: "Submitted",
      submittedAt: new Date().toISOString(),
      data: grievanceData,
      isAnonymous: values.isAnonymous
    });

    // Notify Faculty Advisor
    if (studentProfile && studentProfile.department && studentProfile.section) {
      const mappings = getFacultyMappings();
      const groupKey = `${studentProfile.department.toUpperCase()}-${studentProfile.section}`;
      const advisorMapping = mappings[groupKey];
      if (advisorMapping?.facultyId) {
        const advisor = getStaffByEmail(advisorMapping.facultyId);
        if (advisor) {
          saveNotification({
            message: `A sensitive report (${reportDetails.grievanceTypeName}) has been filed by a student you advise.`,
            targetUser: advisor.email,
            type: 'security_report',
          });
        }
      }
    }

    toast({
      title: "Grievance Report Submitted",
      description: "Your report has been confidentially submitted. The appropriate committee will review it.",
    });

    setIsLoading(false);
    router.push("/");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">{reportDetails.title}</h1>
        <p className="text-muted-foreground">{reportDetails.description}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Report Form</CardTitle>
          <CardDescription>Please provide all necessary details below. This form is confidential.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="personInvolved"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Person(s) Involved</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter name(s) and role/designation if known" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description of Incident</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Describe the incident in detail" className="min-h-[150px]" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="evidence"
                render={() => (
                  <FormItem>
                    <FormLabel>Upload Evidence (Optional)</FormLabel>
                    <FormControl>
                      <label className="relative flex items-center gap-2 cursor-pointer h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                        <Upload className="h-4 w-4 text-muted-foreground" />
                        <span className={attachmentName ? "text-foreground" : "text-muted-foreground"}>
                          {attachmentName || "Choose a file (screenshot, document, etc.)"}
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
              <FormField
                control={form.control}
                name="isAnonymous"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow-sm">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Submit Anonymously</FormLabel>
                      <FormMessage />
                      <p className="text-sm text-muted-foreground">
                        If checked, your name and user ID will not be attached to this report.
                      </p>
                    </div>
                  </FormItem>
                )}
              />
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <AlertTriangle className="h-4 w-4" />
                <span>This report will be reviewed by the appropriate committee. False reports may result in disciplinary action.</span>
              </div>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting Report...
                  </>
                ) : (
                  "Submit Report"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
