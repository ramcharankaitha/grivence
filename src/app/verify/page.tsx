
"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import jsQR from "jsqr";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldCheck, CameraOff, Upload, CheckCircle, XCircle, Clock, ScanLine, Video, VideoOff } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import type { VerificationLog } from '@/lib/data';
import { getVerificationLogs, saveVerificationLog } from '@/lib/storage';
import { roleDetails } from '@/components/user-nav';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface SignatureData {
  requestId: string;
  approverName: string;
  approvalTimestamp: string;
  signatureId: string;
}

export default function VerifyPage() {
  const [scanResult, setScanResult] = useState<SignatureData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [verificationLogs, setVerificationLogs] = useState<VerificationLog[]>([]);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [activeTab, setActiveTab] = useState("scanner");

  const processScanResult = useCallback((resultText: string) => {
    try {
      const data = JSON.parse(resultText);
      if (data.signatureId && data.approverName && data.approvalTimestamp && data.requestId) {
        setScanResult(data);
        setError(null);
        setIsScanning(false); // Stop scanning on success
        
        const currentUserRole = localStorage.getItem("userRole") as keyof typeof roleDetails;
        const currentUser = roleDetails[currentUserRole];

        const newLog: VerificationLog = {
          id: `VLOG-${Date.now()}`,
          documentId: data.requestId,
          scannerId: currentUser.email,
          scannerName: currentUser.name,
          scanTimestamp: new Date().toISOString(),
        };

        saveVerificationLog(newLog);
        setVerificationLogs(getVerificationLogs());

        toast({
          title: "Verification Successful",
          description: "Document signature is valid.",
        });

      } else {
        throw new Error("Invalid QR code format. Missing required data.");
      }
    } catch (e: any) {
      setError(e.message || "Not a valid signature QR code.");
      setScanResult(null);
    }
  }, [toast]);


  const startScan = useCallback(() => {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute("playsinline", "true"); // required for iOS
          videoRef.current.play();
          setIsScanning(true);
          setError(null);
        }
      })
      .catch(err => {
        console.error("Camera access error:", err);
        setError("Camera access was denied. Please enable it in your browser settings.");
        setIsScanning(false);
      });
  }, []);

  const stopScan = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  }, []);

  // Effect to handle the scanning loop
  useEffect(() => {
    let animationFrameId: number;

    const tick = () => {
      if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA && canvasRef.current && isScanning) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          canvas.height = video.videoHeight;
          canvas.width = video.videoWidth;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          });
          
          if (code) {
             processScanResult(code.data);
          }
        }
      }
      animationFrameId = requestAnimationFrame(tick);
    };

    if (isScanning && activeTab === 'scanner') {
        animationFrameId = requestAnimationFrame(tick);
    }

    return () => {
        cancelAnimationFrame(animationFrameId);
    };
  }, [isScanning, processScanResult, activeTab]);

  useEffect(() => {
    setIsClient(true);
    setVerificationLogs(getVerificationLogs());
  }, []);
  
  // Cleanup effect
  useEffect(() => {
    return () => {
        stopScan();
    }
  }, [stopScan]);
  
  useEffect(() => {
    if (activeTab !== 'scanner') {
        stopScan();
    }
  }, [activeTab, stopScan]);


  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const image = new Image();
      image.onload = () => {
        if (!canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        canvas.width = image.width;
        canvas.height = image.height;
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);

        if (code) {
          processScanResult(code.data);
        } else {
          setError('Could not decode QR code from the uploaded image.');
          setScanResult(null);
        }
      };
      image.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  if (!isClient) return null;

  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold font-headline">Verify Document</h1>
        <p className="text-muted-foreground">Scan a document's QR code to verify its authenticity.</p>
      </div>

       <Tabs defaultValue="scanner" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="scanner">QR Scanner</TabsTrigger>
          <TabsTrigger value="history">Scan History</TabsTrigger>
        </TabsList>
        <TabsContent value="scanner">
           <Card>
            <CardHeader>
                <CardTitle>Scan Signature</CardTitle>
                <CardDescription>Point your camera at the QR code on the document or upload an image of it.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-2 aspect-video flex items-center justify-center bg-muted/50 overflow-hidden relative">
                    <video ref={videoRef} className="w-full h-full object-cover" hidden={!isScanning} />
                    <canvas ref={canvasRef} style={{ display: 'none' }} />
                    {!isScanning && (
                        <div className="text-center text-muted-foreground">
                            <CameraOff className="h-12 w-12 mx-auto" />
                            <p className="mt-2">Camera is off. Click Start Scan to begin.</p>
                        </div>
                    )}
                     {isScanning && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-64 h-64 border-4 border-primary/50 rounded-lg animate-pulse" />
                        </div>
                    )}
                </div>
                <div className="flex gap-2">
                    {isScanning ? (
                         <Button variant="destructive" className="w-full" onClick={stopScan}>
                            <VideoOff className="mr-2 h-4 w-4" /> Stop Scan
                        </Button>
                    ) : (
                         <Button className="w-full" onClick={startScan}>
                            <Video className="mr-2 h-4 w-4" /> Start Scan
                        </Button>
                    )}

                    <Button variant="outline" className="w-full" onClick={() => fileInputRef.current?.click()}>
                        <Upload className="mr-2 h-4 w-4" /> Upload Image
                    </Button>
                </div>
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />

                {error && (
                    <Alert variant="destructive">
                        <XCircle className="h-4 w-4" />
                        <AlertTitle>Verification Failed</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
                {scanResult && (
                    <Alert variant="default" className="border-green-500 bg-green-50 text-green-900">
                        <ShieldCheck className="h-4 w-4 text-green-600" />
                        <AlertTitle>Document Verified</AlertTitle>
                        <AlertDescription>
                            <p><strong>Request ID:</strong> {scanResult.requestId}</p>
                            <p><strong>Signature ID:</strong> <span className="font-mono text-xs">{scanResult.signatureId}</span></p>
                            <p><strong>Approved By:</strong> {scanResult.approverName}</p>
                            <p><strong>Approved On:</strong> {new Date(scanResult.approvalTimestamp).toLocaleString()}</p>
                        </AlertDescription>
                    </Alert>
                )}
            </CardContent>
        </Card>
        </TabsContent>
         <TabsContent value="history">
            <Card>
                <CardHeader>
                    <CardTitle>Recent Verifications</CardTitle>
                    <CardDescription>A log of all documents scanned by users in the organization.</CardDescription>
                </CardHeader>
                <CardContent>
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Document ID</TableHead>
                                <TableHead>Scanned By</TableHead>
                                <TableHead>Date & Time</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {verificationLogs.length > 0 ? verificationLogs.map(log => (
                                <TableRow key={log.id}>
                                    <TableCell className="font-mono text-xs">{log.documentId}</TableCell>
                                    <TableCell>{log.scannerName}</TableCell>
                                    <TableCell>{new Date(log.scanTimestamp).toLocaleString()}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="h-24 text-center">No verification scans recorded yet.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
