

"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Printer, Check, Clock, ShieldCheck, XCircle } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import jsbarcode from "jsbarcode";
import QRCode from "qrcode";
import type { UserRequest } from "@/lib/data";
import { format } from "date-fns";
import { WorkflowStatus } from "@/components/workflow-status";

interface SignatureData {
  requestId: string;
  approverName: string;
  approvalTimestamp: string;
  signatureId: string;
}

export function DocumentViewer({ request }: { request: UserRequest | null }) {
  const [printedOnTimestamp, setPrintedOnTimestamp] = useState("");
  const [universityName, setUniversityName] = useState("NetLink University");
  const qrCodeRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const name = localStorage.getItem("universityName");
    if (name) {
      setUniversityName(name);
    }
  }, []);

  useEffect(() => {
    if (request?.id) {
      jsbarcode("#barcode", request.id, {
        format: "CODE128",
        displayValue: true,
        fontSize: 14,
        height: 60,
        margin: 0,
      });
    }

    if (request?.status === 'Approved' && request.signatureId && qrCodeRef.current) {
        const signatureData: SignatureData = {
            requestId: request.id,
            approverName: request.approverName!,
            approvalTimestamp: request.approvalTimestamp!,
            signatureId: request.signatureId!,
        };
        QRCode.toCanvas(qrCodeRef.current, JSON.stringify(signatureData), { width: 100, margin: 1 }, (error) => {
            if (error) console.error('QR Code generation failed:', error);
        });
    }

  }, [request]);

  const handlePrint = () => {
    setPrintedOnTimestamp(new Date().toLocaleString());
    setTimeout(() => {
        window.print();
    }, 100);
  };

  if (!request) {
    return (
        <div className="space-y-6 print:hidden">
            <h1 className="text-3xl font-bold font-headline">Document Not Found</h1>
            <p className="text-muted-foreground">The requested document does not exist or could not be loaded.</p>
        </div>
    );
  }

  const isApproved = request.status === 'Approved';
  
  const watermarkText = `${universityName} - ${request.id} - ${request.studentName}`;
  const watermarkStyle = {
    backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' version='1.1' height='70px' width='400px'><text x='0' y='35' fill='rgba(0, 0, 0, 0.04)' font-size='14' font-family='Verdana, sans-serif' font-weight='bold' transform='rotate(-30, 150, 0)'>${watermarkText}</text></svg>")`,
    backgroundRepeat: 'repeat',
  };


  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <div>
            <h1 className="text-3xl font-bold font-headline">Document Viewer</h1>
            <p className="text-muted-foreground">Official record for request: {request.id}</p>
        </div>
        <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print Document
        </Button>
      </div>

      <div className="printable-area">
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
          <CardHeader className="bg-muted/30 border-b">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="font-headline">{universityName}</CardTitle>
                <CardDescription>Service Request Form</CardDescription>
              </div>
              <div className="text-right">
                  <svg id="barcode"></svg>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold text-sm text-muted-foreground">APPLICANT</h3>
                <p>{request.studentName}</p>
              </div>
              <div>
                <h3 className="font-semibold text-sm text-muted-foreground">DEPARTMENT</h3>
                <p>Computer Science</p>
              </div>
              <div>
                <h3 className="font-semibold text-sm text-muted-foreground">REQUEST TYPE</h3>
                <p>{request.requestType}</p>
              </div>
              <div>
                <h3 className="font-semibold text-sm text-muted-foreground">SUBMITTED ON</h3>
                <p>{new Date(request.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
            <Separator />

            {['leave', 'medical', 'on-duty'].includes(request.requestType) ? (
                <>
                    {request.reason && 
                        <div>
                            <h3 className="font-semibold text-sm text-muted-foreground">REASON</h3>
                            <p>{request.reason}</p>
                        </div>
                    }
                     {request.eventName && 
                        <div>
                            <h3 className="font-semibold text-sm text-muted-foreground">EVENT NAME</h3>
                            <p>{request.eventName}</p>
                        </div>
                    }
                    {request.eventPlace && 
                        <div>
                            <h3 className="font-semibold text-sm text-muted-foreground">EVENT PLACE</h3>
                            <p>{request.eventPlace}</p>
                        </div>
                    }
                    {request.dates && (
                        <div>
                            <h3 className="font-semibold text-sm text-muted-foreground">DATES REQUESTED</h3>
                            <p>{request.dates?.from ? (
                            request.dates.to ? (
                            <>
                                {format(new Date(request.dates.from), "LLL dd, y")} -{" "}
                                {format(new Date(request.dates.to), "LLL dd, y")}
                            </>
                            ) : (
                            format(new Date(request.dates.from), "LLL dd, y")
                            )
                            ) : (
                            "N/A"
                            )}</p>
                        </div>
                    )}
                    {request.requestText && (
                         <div>
                            <h3 className="font-semibold text-sm text-muted-foreground">ADDITIONAL DETAILS</h3>
                            <p className="whitespace-pre-wrap">{request.requestText}</p>
                        </div>
                    )}
                </>
            ) : (
                <div>
                    <h3 className="font-semibold text-sm text-muted-foreground">REQUEST DETAILS</h3>
                    <p className="whitespace-pre-wrap">{request.requestText || "No details provided."}</p>
                </div>
            )}
             
            {request.attachmentUrl && (
                <>
                <Separator />
                <div>
                    <h3 className="font-semibold text-sm text-muted-foreground">ATTACHMENT</h3>
                    <a href={request.attachmentUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline noprint">
                        {request.attachmentName || 'View Attachment'}
                    </a>
                     <p className="text-sm text-muted-foreground print:block hidden">See attached document: {request.attachmentName}</p>
                </div>
                </>
            )}

            <Separator />
            <div>
              <h3 className="font-semibold text-sm text-muted-foreground mb-4">APPROVAL WORKFLOW</h3>
               <WorkflowStatus request={request} />

               {isApproved && (
                 <div className="mt-6 flex justify-end">
                      <div className="text-center">
                            <div className="relative w-28 h-28 mx-auto my-2 p-2">
                                  <canvas ref={qrCodeRef} className="w-full h-full"></canvas>
                            </div>
                            <p className="font-bold text-green-600 flex items-center justify-center gap-1"><ShieldCheck className="h-4 w-4" /> E-Signed & Approved</p>
                            <p className="text-xs text-muted-foreground">{request.approverName}</p>
                            <p className="text-xs text-muted-foreground">{new Date(request.approvalTimestamp!).toLocaleString()}</p>
                      </div>
                 </div>
               )}
            </div>
            <Separator />
            {printedOnTimestamp && (
              <div className="text-xs text-muted-foreground text-center">
                <p>Document generated via secure workflow.</p>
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
