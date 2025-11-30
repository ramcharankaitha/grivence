
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getSubmissionsByUserId } from "@/lib/storage";
import type { FeedbackSubmission } from "@/lib/data";
import { MessageSquare, Calendar } from "lucide-react";

export default function MyFeedbackPage() {
    const [submissions, setSubmissions] = useState<FeedbackSubmission[]>([]);

    useEffect(() => {
        const userEmail = localStorage.getItem("userEmail");
        if (userEmail) {
            setSubmissions(getSubmissionsByUserId(userEmail));
        }
    }, []);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline">My Feedback Submissions</h1>
                <p className="text-muted-foreground">A record of all the feedback you have provided.</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Submission History</CardTitle>
                    <CardDescription>Here is a list of all the feedback surveys you have completed.</CardDescription>
                </CardHeader>
                <CardContent>
                    {submissions.length > 0 ? (
                        <Accordion type="single" collapsible className="w-full">
                            {submissions.map((submission) => (
                                <AccordionItem value={submission.id} key={submission.id}>
                                    <AccordionTrigger>
                                        <div className="flex justify-between items-center w-full pr-4">
                                            <div className="flex items-center gap-3">
                                                <MessageSquare className="h-5 w-5 text-primary" />
                                                <span className="font-semibold">{submission.surveyTitle}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Calendar className="h-4 w-4" />
                                                <span>{new Date(submission.submittedAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <div className="pl-6 pr-2 py-2 space-y-3 bg-muted/50 rounded-md">
                                            {submission.answers.map(answer => (
                                                <div key={answer.questionId}>
                                                    <p className="font-medium text-sm">{answer.questionText}</p>
                                                    <p className="text-muted-foreground text-sm pl-4">- {answer.answer}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    ) : (
                        <p className="text-muted-foreground text-center py-8">You have not submitted any feedback yet.</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
