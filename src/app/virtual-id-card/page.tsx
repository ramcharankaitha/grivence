"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Download, Edit, User, Mail, Phone, Calendar, MapPin, GraduationCap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getVirtualIDCardByStudent, getAllVirtualIDCards, getStudentByEmail } from "@/lib/storage";
import { VirtualIDCard } from "@/lib/data";

export default function VirtualIDCardPage() {
  const [idCard, setIdCard] = useState<VirtualIDCard | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadIDCard();
    
    // Refresh ID card data every 10 seconds to catch updates
    const interval = setInterval(loadIDCard, 10000);
    
    return () => clearInterval(interval);
  }, []);

  const loadIDCard = () => {
    try {
      const currentUserEmail = localStorage.getItem("userEmail");
      if (!currentUserEmail) {
        setLoading(false);
        return;
      }
      
      const card = getVirtualIDCardByStudent(currentUserEmail);
      
      if (card) {
        setIdCard(card);
      } else {
        // Get student data to populate the ID card
        const student = getStudentByEmail(currentUserEmail);
        const studentName = student?.current?.username || "Student Name";
        const studentRegNo = student?.current?.regNo || "REG001";
        const department = student?.current?.department || "Computer Science";
        const year = student?.current?.year || 3;
        const section = student?.current?.section || "A";
        const batch = student?.current?.batch || "2021-2025";

        // Generate a default ID card if none exists
        const defaultCard: VirtualIDCard = {
          id: "default-id-card",
          studentId: currentUserEmail,
          studentName: studentName,
          studentRegNo: studentRegNo,
          department: department,
          year: year,
          section: section,
          batch: batch,
          photo: "/api/placeholder/150/150",
          qrCode: "QR_CODE_DATA_HERE",
          issueDate: new Date().toISOString().split('T')[0],
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          status: "active",
          customHTML: `
            <div class="id-card" style="
              width: 350px; 
              height: 220px; 
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              border-radius: 15px;
              padding: 20px;
              color: white;
              font-family: 'Arial', sans-serif;
              box-shadow: 0 10px 30px rgba(0,0,0,0.3);
              position: relative;
              overflow: hidden;
            ">
              <div style="position: absolute; top: -50px; right: -50px; width: 100px; height: 100px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
              <div style="position: absolute; bottom: -30px; left: -30px; width: 60px; height: 60px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
              
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px;">
                <div>
                  <h2 style="margin: 0; font-size: 24px; font-weight: bold;">NETLINK UNIVERSITY</h2>
                  <p style="margin: 5px 0 0 0; font-size: 12px; opacity: 0.9;">Student Identity Card</p>
                </div>
                <div style="width: 60px; height: 60px; background: white; border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                  <div style="width: 50px; height: 50px; background: #f0f0f0; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 20px; color: #666;">👤</div>
                </div>
              </div>
              
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <p style="margin: 0; font-size: 16px; font-weight: bold;">{{studentName}}</p>
                  <p style="margin: 5px 0; font-size: 12px; opacity: 0.9;">{{studentRegNo}}</p>
                  <p style="margin: 0; font-size: 12px; opacity: 0.9;">{{department}} - Year {{year}}</p>
                  <p style="margin: 5px 0 0 0; font-size: 12px; opacity: 0.9;">Section {{section}} | {{batch}}</p>
                </div>
                <div style="text-align: right;">
                  <p style="margin: 0; font-size: 10px; opacity: 0.8;">Valid Until</p>
                  <p style="margin: 0; font-size: 12px; font-weight: bold;">{{expiryDate}}</p>
                </div>
              </div>
            </div>
          `,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        setIdCard(defaultCard);
      }
    } catch (error) {
      console.error('Error loading ID card:', error);
      toast({
        title: "Error",
        description: "Failed to load ID card",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadIDCard = () => {
    if (!idCard) return;

    // In a real application, this would generate and download a PDF or image
    const content = `
VIRTUAL ID CARD
Student: ${idCard.studentName}
Registration Number: ${idCard.studentRegNo}
Department: ${idCard.department}
Year: ${idCard.year}
Section: ${idCard.section}
Batch: ${idCard.batch}
Issue Date: ${idCard.issueDate}
Expiry Date: ${idCard.expiryDate}
Status: ${idCard.status}
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `id-card-${idCard.studentRegNo}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download Started",
      description: "ID card download has started",
    });
  };

  const renderCustomIDCard = () => {
    if (!idCard?.customHTML) return null;

    // Replace placeholders with actual data
    let html = idCard.customHTML
      .replace(/\{\{studentName\}\}/g, idCard.studentName)
      .replace(/\{\{studentRegNo\}\}/g, idCard.studentRegNo)
      .replace(/\{\{department\}\}/g, idCard.department)
      .replace(/\{\{year\}\}/g, idCard.year.toString())
      .replace(/\{\{section\}\}/g, idCard.section)
      .replace(/\{\{batch\}\}/g, idCard.batch)
      .replace(/\{\{expiryDate\}\}/g, idCard.expiryDate);

    return (
      <div 
        dangerouslySetInnerHTML={{ __html: html }}
        className="flex justify-center"
      />
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'suspended': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p>Loading ID card...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!idCard) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="p-6 text-center">
            <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No ID Card Available</h3>
            <p className="text-gray-600">Your virtual ID card will appear here once it is generated.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Virtual ID Card</h1>
        <p className="text-gray-600">Your digital student identity card</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* ID Card Display */}
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Your ID Card</h2>
            <Badge className={getStatusColor(idCard.status)}>
              {idCard.status}
            </Badge>
          </div>

          {/* Custom HTML ID Card */}
          <Card className="overflow-hidden">
            <CardContent className="p-6">
              {renderCustomIDCard()}
            </CardContent>
          </Card>

          {/* Download Button */}
          <Button onClick={handleDownloadIDCard} className="w-full" size="lg">
            <Download className="h-4 w-4 mr-2" />
            Download ID Card
          </Button>
        </div>

        {/* Student Information */}
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">Student Information</h2>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Personal Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={idCard.photo} alt={idCard.studentName} />
                  <AvatarFallback>
                    {idCard.studentName.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-lg">{idCard.studentName}</h3>
                  <p className="text-gray-600">{idCard.studentRegNo}</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <GraduationCap className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm font-medium">Department</p>
                    <p className="text-sm text-gray-600">{idCard.department}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm font-medium">Academic Year</p>
                    <p className="text-sm text-gray-600">Year {idCard.year} - Section {idCard.section}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm font-medium">Batch</p>
                    <p className="text-sm text-gray-600">{idCard.batch}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Card Validity</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-700">Issue Date</p>
                  <p className="text-sm text-gray-600">{idCard.issueDate}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Expiry Date</p>
                  <p className="text-sm text-gray-600">{idCard.expiryDate}</p>
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Status</span>
                  <Badge className={getStatusColor(idCard.status)}>
                    {idCard.status}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* QR Code Section */}
          {idCard.qrCode && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <div className="h-5 w-5 bg-black rounded"></div>
                  <span>QR Code</span>
                </CardTitle>
                <CardDescription>
                  Scan this QR code to verify your identity
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <div className="inline-block p-4 bg-white border-2 border-gray-200 rounded-lg">
                  <div className="w-24 h-24 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-500">
                    QR Code
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {idCard.qrCode}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
