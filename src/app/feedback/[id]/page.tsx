
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { getSurveyById, saveFeedbackSubmission, getUserByEmail, getFaqKnowledgeBase } from "@/lib/storage";
import type { FeedbackSurvey, User } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { Send, Star, Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function FeedbackSurveyPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const [survey, setSurvey] = useState<FeedbackSurvey | null>(null);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [blockedKeywords, setBlockedKeywords] = useState<string[]>([]);
    const [validationError, setValidationError] = useState<string | null>(null);
    const surveyId = params.id as string;

    useEffect(() => {
        if (surveyId) {
            setSurvey(getSurveyById(surveyId));
        }
        const email = localStorage.getItem("userEmail");
        if (email) {
            setCurrentUser(getUserByEmail(email));
        }
        // The FAQ knowledge base doubles as our keyword blocklist
        setBlockedKeywords(getFaqKnowledgeBase().flatMap(item => item.keywords));
    }, [surveyId]);

    // Dynamically create a Zod schema from the survey questions
    const formSchema = z.object(
        survey?.questions.reduce((acc, q) => {
            acc[q.id] = z.string().min(1, { message: "This field is required." });
            return acc;
        }, {} as Record<string, z.ZodString>) || {}
    );

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
    });
    
    const checkForBlockedWords = (values: Record<string, any>): boolean => {
        for (const question of survey?.questions || []) {
            if (question.type === 'text') {
                const answer = values[question.id]?.toLowerCase() || '';
                for (const keyword of blockedKeywords) {
                    if (answer.includes(keyword.toLowerCase())) {
                        setValidationError(`Your response to "${question.text}" contains a restricted word. Please revise.`);
                        return true; // Blocked word found
                    }
                }
            }
        }
        setValidationError(null);
        return false; // No blocked words
    };

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        if (!survey || !currentUser) return;
        
        if (checkForBlockedWords(values)) {
            return; // Stop submission if blocked words are found
        }
        
        setIsLoading(true);

        const submission = {
            id: `sub-${Date.now()}`,
            surveyId: survey.id,
            surveyTitle: survey.title,
            userId: currentUser.email,
            userName: currentUser.name,
            submittedAt: new Date().toISOString(),
            answers: survey.questions.map(q => ({
                questionId: q.id,
                questionText: q.text,
                answer: values[q.id],
            })),
        };

        saveFeedbackSubmission(submission);

        toast({
            title: "Feedback Submitted",
            description: "Thank you for completing the survey. Your feedback is valuable to us.",
        });

        router.push("/my-feedback");
    };

    if (!survey) {
        return <div>Loading survey...</div>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline">{survey.title}</h1>
                <p className="text-muted-foreground">{survey.description}</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Survey Form</CardTitle>
                    <CardDescription>Please answer all questions below.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                            {validationError && (
                                <Alert variant="destructive">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertTitle>Submission Blocked</AlertTitle>
                                    <AlertDescription>{validationError}</AlertDescription>
                                </Alert>
                            )}
                            {survey.questions.map(question => (
                                <FormField
                                    key={question.id}
                                    control={form.control}
                                    name={question.id}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{question.text}</FormLabel>
                                            <FormControl>
                                                {question.type === 'text' ? (
                                                    <Textarea placeholder="Your answer..." {...field} />
                                                ) : question.type === 'rating' ? (
                                                    <RadioGroup
                                                        onValueChange={field.onChange}
                                                        defaultValue={field.value}
                                                        className="flex items-center space-x-2"
                                                    >
                                                        {[1, 2, 3, 4, 5].map(value => (
                                                            <FormItem key={value} className="flex flex-col items-center space-y-1">
                                                                <RadioGroupItem value={String(value)} id={`${field.name}-${value}`} className="h-8 w-8" />
                                                                <FormLabel htmlFor={`${field.name}-${value}`} className="font-normal text-xs">{value}</FormLabel>
                                                            </FormItem>
                                                        ))}
                                                    </RadioGroup>
                                                ) : question.type === 'select' && question.options ? (
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select an option" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {question.options.map(option => (
                                                                <SelectItem key={option} value={option}>{option}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                ) : null}
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            ))}
                            <Button type="submit" disabled={isLoading}>
                                {isLoading ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                    <Send className="mr-2 h-4 w-4" />
                                )}
                                Submit Survey
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
