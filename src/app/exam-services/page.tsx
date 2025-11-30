"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, FileText, Users, Clock, MapPin, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getAllExamHallTickets, getAllSeatingArrangements, getAllExamTimetables, getHallTicketsByStudent, getSeatingArrangementByExam, getActiveExamTimetables } from "@/lib/storage";
import { ExamHallTicket, SeatingArrangement, ExamTimetable } from "@/lib/data";

export default function ExamServicesPage() {
  const [activeTab, setActiveTab] = useState<'hall-ticket' | 'seating' | 'timetable'>('hall-ticket');
  const [hallTickets, setHallTickets] = useState<ExamHallTicket[]>([]);
  const [seatingArrangements, setSeatingArrangements] = useState<SeatingArrangement[]>([]);
  const [timetables, setTimetables] = useState<ExamTimetable[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadExamData();
  }, []);

  const loadExamData = () => {
    try {
      const tickets = getAllExamHallTickets();
      const seating = getAllSeatingArrangements();
      const timetable = getAllExamTimetables();
      
      setHallTickets(tickets);
      setSeatingArrangements(seating);
      setTimetables(timetable);
    } catch (error) {
      console.error('Error loading exam data:', error);
      toast({
        title: "Error",
        description: "Failed to load exam data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadHallTicket = (ticket: ExamHallTicket) => {
    // In a real application, this would generate and download a PDF
    const content = `
HALL TICKET
Student: ${ticket.studentName}
Registration Number: ${ticket.studentRegNo}
Exam: ${ticket.examName}
Date: ${ticket.examDate}
Time: ${ticket.examTime}
Venue: ${ticket.venue}
Seat Number: ${ticket.seatNumber}
Instructions: ${ticket.instructions}
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hall-ticket-${ticket.studentRegNo}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download Started",
      description: "Hall ticket download has started",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p>Loading exam services...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Exam Services</h1>
        <p className="text-gray-600">Access your exam-related documents and information</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        <Button
          variant={activeTab === 'hall-ticket' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('hall-ticket')}
          className="flex items-center space-x-2"
        >
          <FileText className="h-4 w-4" />
          <span>Hall Ticket</span>
        </Button>
        <Button
          variant={activeTab === 'seating' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('seating')}
          className="flex items-center space-x-2"
        >
          <Users className="h-4 w-4" />
          <span>Seating Arrangement</span>
        </Button>
        <Button
          variant={activeTab === 'timetable' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('timetable')}
          className="flex items-center space-x-2"
        >
          <Calendar className="h-4 w-4" />
          <span>Exam Timetable</span>
        </Button>
      </div>

      {/* Hall Ticket Tab */}
      {activeTab === 'hall-ticket' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Hall Tickets</h2>
            <Badge variant="outline" className="text-sm">
              {hallTickets.length} tickets available
            </Badge>
          </div>

          {hallTickets.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Hall Tickets Available</h3>
                <p className="text-gray-600">Your hall tickets will appear here once they are generated.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {hallTickets.map((ticket) => (
                <Card key={ticket.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{ticket.examName}</CardTitle>
                      <Badge className={getStatusColor(ticket.status)}>
                        {ticket.status}
                      </Badge>
                    </div>
                    <CardDescription>
                      {ticket.studentName} - {ticket.studentRegNo}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span>{ticket.examDate}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span>{ticket.examTime}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <MapPin className="h-4 w-4" />
                      <span>{ticket.venue}</span>
                    </div>
                    <div className="text-sm">
                      <span className="font-medium">Seat: </span>
                      <span className="text-gray-600">{ticket.seatNumber}</span>
                    </div>
                    <Button 
                      onClick={() => handleDownloadHallTicket(ticket)}
                      className="w-full"
                      size="sm"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Seating Arrangement Tab */}
      {activeTab === 'seating' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Seating Arrangements</h2>
            <Badge variant="outline" className="text-sm">
              {seatingArrangements.length} arrangements available
            </Badge>
          </div>

          {seatingArrangements.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Seating Arrangements Available</h3>
                <p className="text-gray-600">Seating arrangements will appear here once they are published.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {seatingArrangements.map((arrangement) => (
                <Card key={arrangement.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{arrangement.examName}</CardTitle>
                      <Badge className={getStatusColor(arrangement.status)}>
                        {arrangement.status}
                      </Badge>
                    </div>
                    <CardDescription>
                      {arrangement.venue} - {arrangement.examDate}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-sm">
                      <span className="font-medium">Total Seats: </span>
                      <span className="text-gray-600">{arrangement.totalSeats}</span>
                    </div>
                    <div className="text-sm">
                      <span className="font-medium">Your Seat: </span>
                      <span className="text-gray-600">{arrangement.studentSeatNumber || 'Not assigned'}</span>
                    </div>
                    <div className="text-sm">
                      <span className="font-medium">Block: </span>
                      <span className="text-gray-600">{arrangement.block || 'Not specified'}</span>
                    </div>
                    <div className="text-sm">
                      <span className="font-medium">Instructions: </span>
                      <span className="text-gray-600">{arrangement.instructions || 'No special instructions'}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Exam Timetable Tab */}
      {activeTab === 'timetable' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Exam Timetable</h2>
            <Badge variant="outline" className="text-sm">
              {timetables.length} timetables available
            </Badge>
          </div>

          {timetables.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Exam Timetables Available</h3>
                <p className="text-gray-600">Exam timetables will appear here once they are published.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {timetables.map((timetable) => (
                <Card key={timetable.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl">{timetable.examName}</CardTitle>
                        <CardDescription className="mt-1">
                          {timetable.academicYear} - {timetable.semester}
                        </CardDescription>
                      </div>
                      <Badge className={getStatusColor(timetable.status)}>
                        {timetable.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium text-sm text-gray-700 mb-2">Exam Period</h4>
                          <p className="text-sm text-gray-600">
                            {timetable.startDate} to {timetable.endDate}
                          </p>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm text-gray-700 mb-2">Total Subjects</h4>
                          <p className="text-sm text-gray-600">{timetable.subjects.length} subjects</p>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-sm text-gray-700 mb-2">Your Subjects</h4>
                        <div className="space-y-2">
                          {timetable.subjects.map((subject, index) => (
                            <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                              <div>
                                <span className="font-medium text-sm">{subject.subjectName}</span>
                                <p className="text-xs text-gray-600">{subject.subjectCode}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-medium">{subject.examDate}</p>
                                <p className="text-xs text-gray-600">{subject.examTime}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
