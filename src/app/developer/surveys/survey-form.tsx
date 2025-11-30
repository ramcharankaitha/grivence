
"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Trash, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import type { FeedbackSurvey } from "@/lib/data";
import { saveFeedbackSurvey } from "@/lib/storage";

const questionSchema = z.object({
    id: z.string().optional(),
    text: z.string().min(1, "Question text cannot be empty."),
    type: z.enum(['text', 'rating', 'select']),
    options: z.array(z.string()).optional(),
});

const surveySchema = z.object({
    id: z.string().optional(),
    title: z.string().min(5, "Title must be at least 5 characters long."),
    description: z.string().min(10, "Description must be at least 10 characters long."),
    questions: z.array(questionSchema).min(1, "A survey must have at least one question."),
});

type SurveyFormData = z.infer<typeof surveySchema>;

interface SurveyFormProps {
    existingSurvey?: FeedbackSurvey;
}

export function SurveyForm({ existingSurvey }: SurveyFormProps) {
    const router = useRouter();
    const { toast } = useToast();

    const form = useForm<SurveyFormData>({
        resolver: zodResolver(surveySchema),
        defaultValues: existingSurvey || {
            title: "",
            description: "",
            questions: [{ text: "", type: "text", options: [] }],
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "questions",
    });

    const onSubmit = (data: SurveyFormData) => {
        const surveyToSave: FeedbackSurvey = {
            id: existingSurvey?.id || `survey-${Date.now()}`,
            title: data.title,
            description: data.description,
            questions: data.questions.map((q, index) => ({
                id: q.id || `q-${index}`,
                text: q.text,
                type: q.type,
                options: q.type === 'select' ? q.options : undefined,
            })),
        };
        
        saveFeedbackSurvey(surveyToSave);
        toast({
            title: `Survey ${existingSurvey ? 'Updated' : 'Created'}`,
            description: `The survey "${data.title}" has been saved successfully.`,
        });
        router.push("/developer/surveys");
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline">{existingSurvey ? 'Edit Survey' : 'Create New Survey'}</h1>
                <p className="text-muted-foreground">
                    {existingSurvey ? 'Update the details of the survey below.' : 'Design a new survey to gather feedback.'}
                </p>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Survey Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Survey Title</FormLabel>
                                        <FormControl><Input placeholder="e.g., Course Feedback" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Description</FormLabel>
                                        <FormControl><Textarea placeholder="A brief description of what this survey is for." {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Questions</CardTitle>
                            <CardDescription>Add and configure the questions for this survey.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {fields.map((field, index) => (
                                <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                                    <FormField
                                        control={form.control}
                                        name={`questions.${index}.text`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Question {index + 1}</FormLabel>
                                                <FormControl><Input placeholder="e.g., How would you rate the course?" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                     <FormField
                                        control={form.control}
                                        name={`questions.${index}.type`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Question Type</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger><SelectValue placeholder="Select a question type" /></SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="text">Text (Long Answer)</SelectItem>
                                                        <SelectItem value="rating">Rating (1-5)</SelectItem>
                                                        <SelectItem value="select">Multiple Choice (Select)</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    {form.watch(`questions.${index}.type`) === 'select' && (
                                         <FormField
                                            control={form.control}
                                            name={`questions.${index}.options`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Options</FormLabel>
                                                    <FormControl><Input placeholder="Comma-separated options, e.g., Option 1,Option 2" {...field} onChange={e => field.onChange(e.target.value.split(','))} value={Array.isArray(field.value) ? field.value.join(',') : ''} /></FormControl>
                                                    <FormDescription>Enter comma-separated values for the select options.</FormDescription>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    )}

                                    <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2" onClick={() => remove(index)}>
                                        <Trash className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => append({ text: "", type: 'text', options: [] })}
                            >
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add Question
                            </Button>
                        </CardContent>
                    </Card>

                    <Button type="submit">
                        <Save className="mr-2 h-4 w-4" />
                        {existingSurvey ? 'Save Changes' : 'Create Survey'}
                    </Button>
                </form>
            </Form>
        </div>
    );
}

    