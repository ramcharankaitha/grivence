"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { GrievanceSubmission } from "@/lib/data";
import { getStatusClass } from "@/lib/data";
import { getAllGrievances } from "@/lib/storage";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// --- Option 3: render inside dashboard without route change ---
export default function GrievanceReportsModule({ isVisible }: { isVisible: boolean }) {
  const [submissions, setSubmissions] = useState<GrievanceSubmission[]>([]);

  useEffect(() => {
    try {
      const storedSubmissions = getAllGrievances();
      setSubmissions(storedSubmissions);
    } catch (error) {
      console.error("Error loading grievances:", error);
      setSubmissions([]);
    }
  }, []);

  if (!isVisible) return null; // hides module unless active

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Grievance Reports</h1>
        <p className="text-muted-foreground">Review all submitted grievances.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Submitted Grievances</CardTitle>
          <CardDescription>
            A log of all grievances filed through the system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Submitted By</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {submissions.length > 0 ? (
                submissions.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell className="font-mono text-xs">{g.id}</TableCell>
                    <TableCell>{g.userName || "Anonymous"}</TableCell>
                    <TableCell>{g.grievanceTypeName}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{g.severity}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={getStatusClass(g.status as any)}
                      >
                        {g.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(g.submittedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Accordion type="single" collapsible>
                        <AccordionItem value="item-1">
                          <AccordionTrigger className="py-1">
                            View Data
                          </AccordionTrigger>
                          <AccordionContent>
                            <pre className="p-2 bg-muted rounded-md text-xs overflow-auto">
                              {JSON.stringify(g.data, null, 2)}
                            </pre>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No grievances have been submitted yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
