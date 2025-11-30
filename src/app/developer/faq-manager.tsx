
"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Trash, Save, Edit, X } from "lucide-react";
import { getFaqKnowledgeBase, saveFaqKnowledgeBase } from "@/lib/storage";
import type { FaqItem } from "@/lib/data";

const faqSchema = z.object({
  id: z.string().optional(),
  question: z.string().min(5, "Question must be at least 5 characters long."),
  answer: z.string().min(10, "Answer must be at least 10 characters long."),
  keywords: z.array(z.string()).min(1, "At least one keyword is required."),
});

type FaqFormData = z.infer<typeof faqSchema>;

function FaqModal({ onSave, existingFaq }: { onSave: (data: FaqItem) => void; existingFaq?: FaqItem | null }) {
    const form = useForm<FaqFormData>({
        resolver: zodResolver(faqSchema),
        defaultValues: existingFaq ? {
            ...existingFaq,
            keywords: existingFaq.keywords || [],
        } : {
            id: "",
            question: "",
            answer: "",
            keywords: [],
        },
    });

    const onSubmit = (data: FaqFormData) => {
        onSave({
            ...data,
            id: existingFaq?.id || `faq-${Date.now()}`,
        } as FaqItem);
    };

    return (
        <DialogContent className="max-w-2xl">
            <DialogHeader>
                <DialogTitle>{existingFaq ? "Edit" : "Create"} FAQ Entry</DialogTitle>
            </DialogHeader>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-h-[70vh] overflow-y-auto p-4">
                    <FormField control={form.control} name="question" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Question</FormLabel>
                            <FormControl><Input placeholder="e.g., How do I log in?" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="answer" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Answer</FormLabel>
                            <FormControl><Textarea placeholder="Provide a detailed answer..." className="min-h-[120px]" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="keywords" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Keywords (comma-separated)</FormLabel>
                            <FormControl><Input placeholder="login, signin, log in" {...field} onChange={e => field.onChange(e.target.value.split(',').map(k => k.trim()))} value={Array.isArray(field.value) ? field.value.join(', ') : ''} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="submit"><Save className="mr-2 h-4 w-4" /> Save Entry</Button>
                        </DialogClose>
                    </DialogFooter>
                </form>
            </Form>
        </DialogContent>
    )
}

export function FaqManager() {
    const [faqItems, setFaqItems] = useState<FaqItem[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        setFaqItems(getFaqKnowledgeBase());
    }, []);

    const handleSave = (data: FaqItem) => {
        let newItems = [...faqItems];
        const existingIndex = newItems.findIndex(t => t.id === data.id);
        if (existingIndex > -1) {
            newItems[existingIndex] = data;
        } else {
            newItems.push(data);
        }
        saveFaqKnowledgeBase(newItems);
        setFaqItems(newItems);
        toast({ title: "Success", description: `FAQ entry has been saved.` });
        setIsModalOpen(false);
        setEditingFaq(null);
    };
    
    const handleEdit = (item: FaqItem) => {
        setEditingFaq(item);
        setIsModalOpen(true);
    };

    const handleAddNew = () => {
        setEditingFaq(null);
        setIsModalOpen(true);
    };

    const handleDelete = (itemId: string) => {
        let newItems = faqItems.filter(t => t.id !== itemId);
        saveFaqKnowledgeBase(newItems);
        setFaqItems(newItems);
        toast({ title: "Deleted", description: "FAQ entry has been deleted.", variant: "destructive"});
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold font-headline">FAQ Knowledge Base</h1>
                    <p className="text-muted-foreground">Manage the questions and answers for the public FAQ chatbot.</p>
                </div>
                <Button onClick={handleAddNew}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add New FAQ
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Existing FAQ Entries</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {faqItems.map(item => (
                        <div key={item.id} className="p-4 border rounded-lg flex items-start justify-between">
                            <div className="flex-1">
                                <h3 className="font-semibold">{item.question}</h3>
                                <p className="text-sm text-muted-foreground mt-1">{item.answer}</p>
                                <div className="mt-2 flex flex-wrap gap-1">
                                    {item.keywords.map(kw => (
                                        <span key={kw} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{kw}</span>
                                    ))}
                                </div>
                            </div>
                            <div className="flex items-center ml-4">
                                <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit className="h-4 w-4" /></Button>
                                <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}><Trash className="h-4 w-4 text-destructive" /></Button>
                            </div>
                        </div>
                    ))}
                    {faqItems.length === 0 && <p className="text-muted-foreground text-center">No FAQ entries configured.</p>}
                </CardContent>
            </Card>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <FaqModal onSave={handleSave} existingFaq={editingFaq} />
            </Dialog>
        </div>
    );
}
