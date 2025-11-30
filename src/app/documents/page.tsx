
"use client";

import { useEffect, useState, useMemo } from "react";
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
import { Eye, FileText, Search, Calendar as CalendarIcon } from "lucide-react"
import Link from "next/link"
import type { UserRequest } from "@/lib/data";
import { getAllRequests } from "@/lib/storage";
import { getStatusClass } from "@/lib/data";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { DateRange } from "react-day-picker";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function DocumentsPage() {
  const [allRequests, setAllRequests] = useState<UserRequest[]>([]);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState<DateRange | undefined>(undefined);

  useEffect(() => {
    const allDocs = getAllRequests();
    setAllRequests(allDocs);
  }, []);

  const filteredRequests = useMemo(() => {
    return allRequests.filter(req => {
        if (searchTerm && 
            !req.studentName.toLowerCase().includes(searchTerm.toLowerCase()) &&
            !req.id.toLowerCase().includes(searchTerm.toLowerCase()) &&
            !req.requestType.toLowerCase().includes(searchTerm.toLowerCase())) {
            return false;
        }

        if (statusFilter !== 'all' && req.status !== statusFilter) {
            return false;
        }
        
        if (typeFilter !== 'all' && req.requestType !== typeFilter) {
            return false;
        }
        
        if (dateFilter?.from) {
            const reqDate = new Date(req.createdAt);
            if (dateFilter.to) {
                if (reqDate < dateFilter.from || reqDate > dateFilter.to) {
                    return false;
                }
            } else {
                if (reqDate < dateFilter.from || reqDate >= new Date(dateFilter.from.getTime() + 86400000)) {
                    return false;
                }
            }
        }
        return true;
    });
  }, [searchTerm, statusFilter, typeFilter, dateFilter, allRequests]);

  const requestTypes = useMemo(() => [...new Set(allRequests.map(r => r.requestType))], [allRequests]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Document Repository</h1>
        <p className="text-muted-foreground">Search and filter all official documents and generated request files.</p>
      </div>

       <Card>
        <CardHeader>
            <CardTitle>Filter & Search</CardTitle>
            <CardDescription>Use the controls below to search and filter the document history.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative lg:col-span-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                        placeholder="Search by student, ID, type..." 
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                        <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="Approved">Approved</SelectItem>
                        <SelectItem value="Rejected">Rejected</SelectItem>
                    </SelectContent>
                </Select>
                 <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger>
                        <SelectValue placeholder="Filter by type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        {requestTypes.map(type => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                 <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        className={cn(
                        "w-full justify-start text-left font-normal lg:col-span-2",
                        !dateFilter && "text-muted-foreground"
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateFilter?.from ? (
                        dateFilter.to ? (
                            <>
                            {format(dateFilter.from, "LLL dd, y")} -{" "}
                            {format(dateFilter.to, "LLL dd, y")}
                            </>
                        ) : (
                            format(dateFilter.from, "LLL dd, y")
                        )
                        ) : (
                        <span>Pick a date range</span>
                        )}
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                        initialFocus
                        mode="range"
                        defaultMonth={dateFilter?.from}
                        selected={dateFilter}
                        onSelect={setDateFilter}
                        numberOfMonths={2}
                    />
                    </PopoverContent>
                </Popover>
            </div>
        </CardContent>
      </Card>


      <Card>
        <CardHeader>
          <CardTitle>Documents</CardTitle>
           <CardDescription>
            {filteredRequests.length > 0
              ? `Found ${filteredRequests.length} documents matching your criteria.`
              : "No documents match your current filters."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document ID</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRequests.length > 0 ? filteredRequests.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    {doc.id}
                  </TableCell>
                  <TableCell>{doc.studentName}</TableCell>
                  <TableCell>{doc.requestType}</TableCell>
                  <TableCell>{new Date(doc.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStatusClass(doc.status)}>{doc.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/documents/${doc.id}`}>
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">View Document</span>
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24">No documents found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
