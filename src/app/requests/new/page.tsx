"use client";

import { ProofreadForm } from "./proofread-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewRequestPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Submit a New Request</h1>
        <p className="text-muted-foreground">Fill out the form below. Use the AI proofreader for assistance.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Request Details</CardTitle>
          <CardDescription>Clearly state your request. Policy text will be shown for your selected request type.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProofreadForm />
        </CardContent>
      </Card>
    </div>
  );
}
