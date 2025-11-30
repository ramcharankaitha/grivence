
"use client";

import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Trash, Save, Edit, X } from "lucide-react";
import { getGrievanceTypes, saveGrievanceTypes } from "@/lib/storage";
import type { GrievanceType, GrievanceField } from "@/lib/data";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

const grievanceFieldSchema = z.object({
  id: z.string().min(1, "ID cannot be empty.").regex(/^[a-z0-9_]+$/, "ID must be lowercase letters, numbers, and underscores only."),
  label: z.string().min(1, "Label cannot be empty."),
  type: z.enum(['text', 'textarea', 'select', 'service_request_picker']),
  required: z.boolean(),
  options: z.array(z.string()).optional(),
});

const grievanceTypeSchema = z.object({
  id: z.string().min(1, "ID cannot be empty.").regex(/^[a-z0-9_]+$/, "ID must be lowercase letters, numbers, and underscores only."),
  name: z.string().min(3, "Name must be at least 3 characters."),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  fields: z.array(grievanceFieldSchema).min(1, "At least one field is required."),
});

type GrievanceTypeFormData = z.infer<typeof grievanceTypeSchema>;

function GrievanceTypeModal({ onSave, existingType }: { onSave: (data: GrievanceType) => void; existingType?: GrievanceType | null }) {
    const form = useForm<GrievanceTypeFormData>({
        resolver: zodResolver(grievanceTypeSchema),
        defaultValues: existingType || {
            id: "",
            name: "",
            severity: "medium",
            fields: [{ id: "", label: "", type: "text", required: false, options: [] }],
        },
    });

    const { fields, append, remove, update } = useFieldArray({
        control: form.control,
        name: "fields",
    });

    const onSubmit = (data: GrievanceTypeFormData) => {
        onSave(data as GrievanceType);
    };

    return (
        <DialogContent className="max-w-2xl">
            <DialogHeader>
                <DialogTitle>{existingType ? "Edit" : "Create"} Grievance Type</DialogTitle>
            </DialogHeader>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-h-[70vh] overflow-y-auto p-4">
                    <div className="grid grid-cols-2 gap-4">
                        <FormField control={form.control} name="name" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Grievance Name</FormLabel>
                                <FormControl><Input placeholder="e.g., Service Request Issue" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="id" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Unique ID</FormLabel>
                                <FormControl><Input placeholder="e.g., service_request_issue" {...field} disabled={!!existingType} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>
                    <FormField control={form.control} name="severity" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Severity</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="low">Low</SelectItem>
                                    <SelectItem value="medium">Medium</SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                    <SelectItem value="critical">Critical</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />

                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Form Fields</h3>
                        {fields.map((field, index) => (
                            <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                                <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => remove(index)}>
                                    <X className="h-4 w-4 text-destructive" />
                                </Button>
                                <div className="grid grid-cols-2 gap-4">
                                     <FormField control={form.control} name={`fields.${index}.label`} render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Field Label</FormLabel>
                                            <FormControl><Input placeholder="e.g., Complaint Details" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                      <FormField control={form.control} name={`fields.${index}.id`} render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Field ID</FormLabel>
                                            <FormControl><Input placeholder="e.g., complaint_details" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                </div>
                                <FormField control={form.control} name={`fields.${index}.type`} render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Field Type</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                <SelectItem value="text">Text</SelectItem>
                                                <SelectItem value="textarea">Text Area</SelectItem>
                                                <SelectItem value="select">Select (Dropdown)</SelectItem>
                                                <SelectItem value="service_request_picker">Service Request Picker</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                                {form.watch(`fields.${index}.type`) === 'select' && (
                                    <FormField control={form.control} name={`fields.${index}.options`} render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Options (comma-separated)</FormLabel>
                                            <FormControl><Input placeholder="Option 1,Option 2" {...field} onChange={e => field.onChange(e.target.value.split(','))} value={Array.isArray(field.value) ? field.value.join(',') : ''} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                )}
                                 <FormField control={form.control} name={`fields.${index}.required`} render={({ field }) => (
                                    <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                                        <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                        <Label className="font-normal">Required</Label>
                                    </FormItem>
                                )} />
                            </div>
                        ))}
                         <Button type="button" variant="outline" onClick={() => append({ id: "", label: "", type: "text", required: false, options: [] })}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Field
                        </Button>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="submit"><Save className="mr-2 h-4 w-4" /> Save Grievance Type</Button>
                        </DialogClose>
                    </DialogFooter>
                </form>
            </Form>
        </DialogContent>
    )
}


export default function GrievanceTypesPage() {
    const [types, setTypes] = useState<GrievanceType[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingType, setEditingType] = useState<GrievanceType | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        setTypes(getGrievanceTypes());
    }, []);

    const handleSave = (data: GrievanceType) => {
        let newTypes = [...types];
        const existingIndex = newTypes.findIndex(t => t.id === data.id);
        if (existingIndex > -1) {
            newTypes[existingIndex] = data;
        } else {
            newTypes.push(data);
        }
        saveGrievanceTypes(newTypes);
        setTypes(newTypes);
        toast({ title: "Success", description: `Grievance type "${data.name}" has been saved.` });
        setIsModalOpen(false);
        setEditingType(null);
    };
    
    const handleEdit = (type: GrievanceType) => {
        setEditingType(type);
        setIsModalOpen(true);
    };

    const handleAddNew = () => {
        setEditingType(null);
        setIsModalOpen(true);
    };

    const handleDelete = (typeId: string) => {
        let newTypes = types.filter(t => t.id !== typeId);
        saveGrievanceTypes(newTypes);
        setTypes(newTypes);
        toast({ title: "Deleted", description: "Grievance type has been deleted.", variant: "destructive"});
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold font-headline">Grievance Types</h1>
                    <p className="text-muted-foreground">Configure the types of grievances users can submit.</p>
                </div>
                <Button onClick={handleAddNew}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add New Type
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Existing Grievance Types</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {types.map(type => (
                        <div key={type.id} className="p-4 border rounded-lg flex items-center justify-between">
                            <div>
                                <h3 className="font-semibold">{type.name} <span className="text-sm font-normal text-muted-foreground capitalize">({type.severity})</span></h3>
                                <p className="text-xs text-muted-foreground font-mono">{type.id}</p>
                                <p className="text-sm text-muted-foreground">{type.fields.length} fields</p>
                            </div>
                            <div className="space-x-2">
                                <Button variant="ghost" size="icon" onClick={() => handleEdit(type)}><Edit className="h-4 w-4" /></Button>
                                <Button variant="ghost" size="icon" onClick={() => handleDelete(type.id)}><Trash className="h-4 w-4 text-destructive" /></Button>
                            </div>
                        </div>
                    ))}
                    {types.length === 0 && <p className="text-muted-foreground text-center">No grievance types configured.</p>}
                </CardContent>
            </Card>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <GrievanceTypeModal onSave={handleSave} existingType={editingType} />
            </Dialog>
        </div>
    );
}
