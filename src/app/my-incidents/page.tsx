
"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getStatusClass, type Incident } from "@/lib/data";
import { getAllIncidents } from "@/lib/storage";
import { Eye, FileText, ShieldAlert } from "lucide-react"
import Link from "next/link"

export default function MyIncidentsPage() {
  const [myIncidents, setMyIncidents] = useState<Incident[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const currentUserEmail = localStorage.getItem("userEmail");
    if (currentUserEmail) {
        const allIncidents = Object.values(getAllIncidents());
        setMyIncidents(allIncidents.filter(inc => inc.log.userEmail === currentUserEmail));
    }
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Reported Incidents</h1>
        <p className="text-muted-foreground">Track the status of all security logs you've reported.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Report History</CardTitle>
          <CardDescription>A log of all your reported security incidents.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Incident ID</TableHead>
                <TableHead>Activity Reported</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date Reported</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myIncidents.length > 0 ? myIncidents.map((incident) => (
                <TableRow key={incident.incidentId}>
                  <TableCell className="font-medium">{incident.incidentId}</TableCell>
                  <TableCell>"{incident.log.activity}"</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStatusClass(incident.status)}>{incident.status}</Badge>
                  </TableCell>
                  <TableCell>{new Date(parseInt(incident.log.id.split('-')[1])).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    {incident.status === 'resolved' || incident.status === 'feedback_submitted' ? (
                        <Button variant="outline" size="sm" asChild>
                            <Link href={`/incidents/${incident.incidentId}`}>
                                <FileText className="h-4 w-4 mr-2" />
                                View Report
                            </Link>
                        </Button>
                    ) : (
                        <span className="text-xs text-muted-foreground italic">No actions available</span>
                    )}
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24">
                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <ShieldAlert className="h-8 w-8" />
                            <span>You have not reported any incidents yet.</span>
                             <Button variant="link" asChild className="p-0 h-auto">
                                <Link href="/login-history">View Login History to report activity</Link>
                            </Button>
                        </div>
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
