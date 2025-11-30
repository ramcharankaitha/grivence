
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getFeedbackSurveys } from "@/lib/storage";
import type { FeedbackSurvey } from "@/lib/data";
import { ClipboardList, ArrowRight } from "lucide-react";

export default function FeedbackPage() {
    const [surveys, setSurveys] = useState<FeedbackSurvey[]>([]);

    useEffect(() => {
        setSurveys(getFeedbackSurveys());
    }, []);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline">Submit Feedback</h1>
                <p className="text-muted-foreground">Choose a survey below to provide your feedback.</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Available Feedback Surveys</CardTitle>
                    <CardDescription>
                        Your input helps us improve. Please select one of the active surveys.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {surveys.length > 0 ? (
                        surveys.map(survey => (
                            <div key={survey.id} className="p-4 border rounded-lg flex items-center justify-between">
                                <div className="flex items-start gap-4">
                                    <ClipboardList className="h-6 w-6 text-primary mt-1" />
                                    <div>
                                        <h3 className="font-semibold">{survey.title}</h3>
                                        <p className="text-sm text-muted-foreground">{survey.description}</p>
                                    </div>
                                </div>
                                <Button asChild>
                                    <Link href={`/feedback/${survey.id}`}>
                                        Start Survey <ArrowRight className="ml-2 h-4 w-4" />
                                    </Link>
                                </Button>
                            </div>
                        ))
                    ) : (
                        <p className="text-muted-foreground text-center py-8">There are no active feedback surveys at this time.</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
