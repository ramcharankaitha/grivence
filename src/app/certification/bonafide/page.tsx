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
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Eye, FileText, Search, Award } from "lucide-react"
import type { UserRequest } from "@/lib/data";
import { getCertificateRequests } from "@/lib/storage";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"

export default function BonafideCertificatesPage() {
  const [requests, setRequests] = useState<UserRequest[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<UserRequest | null>(null);

  useEffect(() => {
    // Only fetch requests that are approved
    const allApprovedBonafide = getCertificateRequests().filter(r => r.status === 'Approved');
    setRequests(allApprovedBonafide);
  }, []);

  const filteredRequests = requests.filter(req =>
    req.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    req.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline flex items-center gap-2">
          <Award className="h-8 w-8" />
          Bonafide Certificate Queue
        </h1>
        <p className="text-muted-foreground">
          Review and print approved requests for bonafide certificates.
        </p>
      </div>

      {/* Search Card */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Approved Requests</CardTitle>
          <CardDescription>
            Use the search box to find a specific student or request ID.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search by student name or ID..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Approved Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Approved & Ready for Printing</CardTitle>
          <CardDescription>
            {filteredRequests.length > 0
              ? `Found ${filteredRequests.length} approved certificate requests.`
              : "No approved certificate requests are waiting for printing."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request ID</TableHead>
                <TableHead>Student Name</TableHead>
                <TableHead>Approved On</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRequests.length > 0 ? (
                filteredRequests.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell className="font-medium flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      {doc.id}
                    </TableCell>
                    <TableCell>{doc.studentName}</TableCell>
                    <TableCell>
                      {doc.approvalTimestamp
                        ? new Date(doc.approvalTimestamp).toLocaleDateString()
                        : "N/A"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedRequest(doc)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View & Print
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center h-24">
                    No approved requests found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal for Viewing & Printing */}
      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bonafide Certificate</DialogTitle>
            <DialogDescription>
              Preview of the approved certificate request.
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-4">
              <p><strong>Request ID:</strong> {selectedRequest.id}</p>
              <p><strong>Student Name:</strong> {selectedRequest.studentName}</p>
              <p>
                <strong>Approved On:</strong>{" "}
                {selectedRequest.approvalTimestamp
                  ? new Date(selectedRequest.approvalTimestamp).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => window.print()}>
              Print
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
