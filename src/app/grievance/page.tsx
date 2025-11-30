
"use client";

import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { AlertTriangle, Send, Loader2 } from "lucide-react";
import { getGrievanceTypes, saveGrievance, getAllRequests, getUserByEmail } from "@/lib/storage";
import type { GrievanceType, GrievanceField, UserRequest, User } from "@/lib/data";

export default function GrievancePage() {
    const { toast } = useToast();
    const [grievanceTypes, setGrievanceTypes] = useState<GrievanceType[]>([]);
    const [selectedType, setSelectedType] = useState<GrievanceType | null>(null);
    const [userRequests, setUserRequests] = useState<UserRequest[]>([]);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const types = getGrievanceTypes();
        setGrievanceTypes(types);

        const email = localStorage.getItem("userEmail");
        if (email) {
            setCurrentUser(getUserByEmail(email));
            const allRequests = getAllRequests();
            setUserRequests(allRequests.filter(req => req.studentId === email));
        }
    }, []);

    const generateFormSchema = (fields: GrievanceField[] = []) => {
        const schemaShape: Record<string, z.ZodType<any, any>> = {};
        fields.forEach(field => {
            let fieldSchema: z.ZodType<any, any> = z.string();
            if (field.required) {
                fieldSchema = fieldSchema.min(1, `${field.label} is required.`);
            } else {
                fieldSchema = fieldSchema.optional();
            }
            schemaShape[field.id] = fieldSchema;
        });
        return z.object(schemaShape);
    };

    const formSchema = generateFormSchema(selectedType?.fields);

    const form = useForm({
        resolver: zodResolver(formSchema),
    });

    const handleTypeChange = (typeId: string) => {
        const type = grievanceTypes.find(t => t.id === typeId) || null;
        setSelectedType(type);
        form.reset(); // Reset form when type changes
    };

    const onSubmit = (values: Record<string, any>) => {
        if (!selectedType || !currentUser) return;
        setIsLoading(true);

        saveGrievance({
            id: `GRV-${Date.now()}`,
            userId: currentUser.email,
            userName: currentUser.name,
            grievanceTypeId: selectedType.id,
            grievanceTypeName: selectedType.name,
            severity: selectedType.severity,
            status: "Submitted",
            submittedAt: new Date().toISOString(),
            data: values,
        });

        toast({
            title: "Grievance Submitted",
            description: "Your grievance has been confidentially submitted. You will be contacted if more information is needed.",
        });
        
        setIsLoading(false);
        setSelectedType(null);
        form.reset();
    };

    const renderField = (field: GrievanceField) => {
        return (
            <FormField
                key={field.id}
                control={form.control}
                name={field.id}
                render={({ field: formField }) => (
                    <FormItem>
                        <FormLabel>{field.label}</FormLabel>
                        <FormControl>
                            {field.type === 'textarea' ? (
                                <Textarea placeholder={`Enter ${field.label}...`} {...formField} />
                            ) : field.type === 'select' && field.options ? (
                                <Select onValueChange={formField.onChange} defaultValue={formField.value}>
                                    <SelectTrigger>
                                        <SelectValue placeholder={`Select ${field.label}`} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {field.options.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            ) : field.type === 'service_request_picker' ? (
                                 <Select onValueChange={formField.onChange} defaultValue={formField.value}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a service request" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {userRequests.map(req => <SelectItem key={req.id} value={req.id}>{req.id} - {req.requestType}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            ) : (
                                <Input type="text" placeholder={`Enter ${field.label}...`} {...formField} />
                            )}
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        );
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline">Lodge a Grievance</h1>
                <p className="text-muted-foreground">Submit a formal grievance for review by the appropriate committee.</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Grievance Form</CardTitle>
                    <CardDescription>
                        All submissions are confidential. Please select the type of grievance to begin.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <Select onValueChange={handleTypeChange} value={selectedType?.id || ""}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a Grievance Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {grievanceTypes.map(type => (
                                        <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {selectedType && (
                                <div className="space-y-4 pt-4 border-t">
                                    {selectedType.fields.map(renderField)}
                                    <Button type="submit" variant="destructive" disabled={isLoading}>
                                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <AlertTriangle className="mr-2 h-4 w-4" />}
                                        Lodge Grievance
                                    </Button>
                                </div>
                            )}
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
