
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getFeedbackSurveys } from "@/lib/storage";
import type { FeedbackSurvey } from "@/lib/data";
import { PlusCircle, Edit } from "lucide-react";

export default function SurveysListPage() {
    const [surveys, setSurveys] = useState<FeedbackSurvey[]>([]);

    useEffect(() => {
        setSurveys(getFeedbackSurveys());
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold font-headline">Feedback Surveys</h1>
                    <p className="text-muted-foreground">Manage all feedback surveys in the application.</p>
                </div>
                <Button asChild>
                    <Link href="/developer/surveys/new">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create New Survey
                    </Link>
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Existing Surveys</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Questions</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {surveys.map(survey => (
                                <TableRow key={survey.id}>
                                    <TableCell className="font-medium">{survey.title}</TableCell>
                                    <TableCell>{survey.description}</TableCell>
                                    <TableCell>{survey.questions.length}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" asChild>
                                            <Link href={`/developer/surveys/edit/${survey.id}`}>
                                                <Edit className="h-4 w-4" />
                                            </Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
