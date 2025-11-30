"use client";

import { useEffect, useState } from "react";
import { DashboardStats } from "@/components/dashboard-stats";
import { QuickActions } from "@/components/quick-actions";
import { RequestCharts } from "@/components/request-charts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Mail, Phone, MapPin } from "lucide-react";
import { getFacultyAdvisorForStudent } from "@/lib/storage";
import type { StaffProfile } from "@/lib/data";

export default function DashboardPage() {
  const [facultyAdvisor, setFacultyAdvisor] = useState<StaffProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadFacultyAdvisor = () => {
      const studentEmail = localStorage.getItem("userEmail");
      if (studentEmail) {
        const advisor = getFacultyAdvisorForStudent(studentEmail);
        setFacultyAdvisor(advisor);
      }
      setIsLoading(false);
    };

    loadFacultyAdvisor();
    
    // Listen for faculty mapping changes
    const handleFacultyMappingChange = () => {
      console.log('Faculty mapping changed, refreshing FA data...');
      loadFacultyAdvisor();
    };
    
    window.addEventListener('facultyMappingChanged', handleFacultyMappingChange);
    
    // Refresh FA data every 10 seconds to catch updates
    const interval = setInterval(loadFacultyAdvisor, 10000);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('facultyMappingChanged', handleFacultyMappingChange);
    };
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
      
      {/* Faculty Advisor Information for Students */}
      {facultyAdvisor && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-blue-600" />
              Your Faculty Advisor
            </CardTitle>
            <CardDescription>
              Your assigned Faculty Advisor for academic guidance and support
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold text-lg">{facultyAdvisor.name}</h3>
                <p className="text-sm text-gray-600">{facultyAdvisor.designation}</p>
                <p className="text-sm text-gray-600">{facultyAdvisor.department}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <span>{facultyAdvisor.email}</span>
                </div>
                {facultyAdvisor.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <span>{facultyAdvisor.phone}</span>
                  </div>
                )}
                {facultyAdvisor.office && (
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span>{facultyAdvisor.office}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <DashboardStats />
      <QuickActions />
      <RequestCharts />
    </div>
  );
}
