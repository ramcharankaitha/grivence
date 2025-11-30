
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Printer, ShieldCheck, User, Calendar, MapPin, AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";
import type { Incident } from "@/lib/data";
import { roleDetails } from "@/components/user-nav";

export function IncidentViewer({ incident }: { incident: Incident | null }) {
  const [printedOnTimestamp, setPrintedOnTimestamp] = useState("");
  const [universityName, setUniversityName] = useState("NetLink University");

  useEffect(() => {
    const name = localStorage.getItem("universityName");
    if (name) {
      setUniversityName(name);
    }
  }, []);

  const handlePrint = () => {
    setPrintedOnTimestamp(new Date().toLocaleString());
    setTimeout(() => {
        window.print();
    }, 100);
  };

  if (!incident) {
    return (
        <div className="space-y-6 print:hidden">
            <h1 className="text-3xl font-bold font-headline">Incident Report Not Found</h1>
            <p className="text-muted-foreground">The requested report does not exist or could not be loaded.</p>
        </div>
    );
  }
  
  const watermarkText = `${universityName} - ${incident.incidentId}`;
  const watermarkStyle = {
    backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' version='1.1' height='70px' width='400px'><text x='0' y='35' fill='rgba(0, 0, 0, 0.04)' font-size='14' font-family='Verdana, sans-serif' font-weight='bold' transform='rotate(-30, 150, 0)'>${watermarkText}</text></svg>")`,
    backgroundRepeat: 'repeat',
  };

  const reporterDetails = roleDetails[incident.log.userId as keyof typeof roleDetails];


  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <div>
            <h1 className="text-3xl font-bold font-headline">Incident Report Viewer</h1>
            <p className="text-muted-foreground">Official record for incident: {incident.id}</p>
        </div>
        <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print Report
        </Button>
      </div>

      <div className="printable-area max-w-4xl mx-auto">
        <Card className="relative overflow-hidden print:shadow-none print:border-none">
          <style jsx global>{`
            @media print {
              body {
                background: #fff;
              }
              .printable-area {
                display: block;
              }
               .noprint {
                display: none;
               }
            }
          `}</style>
          <div 
              className="absolute inset-0 pointer-events-none z-0" 
              style={watermarkStyle}>
          </div>
          <div className="relative z-10">
          <CardHeader className="bg-muted/30 border-b text-center">
            <div className="flex items-center justify-center gap-2">
                <AlertTriangle className="h-8 w-8 text-destructive" />
                <div>
                    <CardTitle className="font-headline text-2xl">{universityName}</CardTitle>
                    <CardDescription className="text-base">Security Incident Closure Report</CardDescription>
                </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="text-center">
                <h2 className="text-xl font-semibold">Incident ID: {incident.incidentId}</h2>
                <p className="text-muted-foreground">Status: Resolved</p>
            </div>
            <Separator />
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="font-semibold text-lg border-b pb-2">Log Details</h3>
                 <p><strong className="w-28 inline-block">Timestamp:</strong> {incident.log.time}</p>
                 <p><strong className="w-28 inline-block">IP Address:</strong> <span className="font-mono">{incident.log.ip}</span></p>
                 <p><strong className="w-28 inline-block">Location:</strong> {incident.log.location}</p>
                 <p><strong className="w-28 inline-block">Activity:</strong> {incident.log.activity}</p>
                 <p><strong className="w-28 inline-block">API Endpoint:</strong> <span className="font-mono text-xs">{incident.log.api}</span></p>
              </div>
              <div className="space-y-4">
                <h3 className="font-semibold text-lg border-b pb-2">User Information</h3>
                 <p><strong className="w-28 inline-block">Reported by:</strong> {reporterDetails.name}</p>
                 <p><strong className="w-28 inline-block">User Email:</strong> {reporterDetails.email}</p>
                 <p><strong className="w-28 inline-block">User Role:</strong> <span className="capitalize">{incident.log.userId}</span></p>
              </div>
            </div>
            
            <Separator />
            
            <div className="space-y-4">
                <h3 className="font-semibold text-lg border-b pb-2">Resolution Details</h3>
                 <p><strong className="w-32 inline-block">Resolution:</strong> The reported login activity was investigated and found to be within expected parameters. No malicious intent was detected. The user has been notified.</p>
                 <p><strong className="w-32 inline-block">Resolved By:</strong> {incident.resolvedBy || 'System'}</p>
                 <p><strong className="w-32 inline-block">Resolved On:</strong> {incident.resolvedAt ? new Date(incident.resolvedAt).toLocaleString() : 'N/A'}</p>
            </div>

            <Separator />
            <div className="flex justify-between items-end pt-8">
              <div className="text-center">
                <p className="border-t pt-2 w-48">Signature of Reporter</p>
              </div>
              <div className="text-center">
                 <p className="border-t pt-2 w-48">Signature of Security Officer</p>
              </div>
            </div>

            {printedOnTimestamp && (
              <div className="text-xs text-muted-foreground text-center pt-6">
                <p>This is a system-generated document.</p>
                <p>Printed On: {printedOnTimestamp}</p>
              </div>
            )}
          </CardContent>
          </div>
        </Card>
      </div>
    </div>
  )
}
