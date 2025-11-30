
"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Printer } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import type { UserRequest, Student, StudentProfile } from "@/lib/data";
import { getStudentByEmail } from "@/lib/storage";

export function DocumentViewer({ request }: { request: UserRequest | null }) {
  const [printedOnTimestamp, setPrintedOnTimestamp] = useState("");
  const [universityName, setUniversityName] = useState("NetLink University");
  const [studentDetails, setStudentDetails] = useState<StudentProfile | null>(null);

  useEffect(() => {
    const name = localStorage.getItem("universityName");
    if (name) {
      setUniversityName(name);
    }
    if (request) {
        // Correctly fetch student details using the studentId from the request, which is their email.
        const student = getStudentByEmail(request.studentId);
        if (student && student.current) {
          setStudentDetails(student.current);
        }
    }
  }, [request]);


  const handlePrint = () => {
    setPrintedOnTimestamp(new Date().toLocaleString());
    setTimeout(() => {
        window.print();
    }, 100);
  };

  if (!request || !studentDetails) {
    return (
        <div className="space-y-6 print:hidden">
            <h1 className="text-3xl font-bold font-headline">Document Not Found</h1>
            <p className="text-muted-foreground">The requested certificate could not be loaded. Ensure the student profile exists.</p>
        </div>
    );
  }
  
  const watermarkText = `${universityName}`;
  const watermarkStyle = {
    backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' version='1.1' height='100px' width='400px'><text x='150' y='50' fill='rgba(0,0,0,0.05)' font-size='32' font-family='Arial, sans-serif' font-weight='bold' transform='rotate(-30, 200, 50)'>${watermarkText}</text></svg>")`,
    backgroundRepeat: 'repeat',
  };

  const getAcademicYear = (batch: string) => {
    const startYear = parseInt(batch);
    const endYear = startYear + 4;
    return `${startYear}-${endYear}`;
  }


  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <div>
            <h1 className="text-3xl font-bold font-headline">Bonafide Certificate</h1>
            <p className="text-muted-foreground">Official record for request: {request.id}</p>
        </div>
        <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print Document
        </Button>
      </div>

      <div className="printable-area bg-white text-black max-w-2xl mx-auto font-serif">
        <Card className="relative overflow-hidden print:shadow-none print:border-none p-8">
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
          <div className="relative z-10 space-y-8">
            <header className="text-center space-y-2">
                <h1 className="text-3xl font-bold tracking-wider">{universityName}</h1>
                <p className="text-sm text-gray-600">(Established under Act of Parliament)</p>
                <h2 className="text-2xl font-semibold pt-6 underline underline-offset-4">BONAFIDE CERTIFICATE</h2>
            </header>
            
            <section className="space-y-6 text-lg leading-relaxed">
                <div className="flex justify-between">
                    <span>Ref No: KARE/CERT/{request.purpose?.toUpperCase()}/{getAcademicYear(studentDetails.batch)}/{request.id.split('-')[1]}</span>
                    <span>Date: {new Date().toLocaleDateString('en-GB')}</span>
                </div>

                <p className="pt-6">
                    This is to certify that <strong className="font-semibold">{studentDetails.username}</strong> (Registration No: <strong className="font-semibold">{studentDetails.regNo}</strong>), {request.parentRelation} <strong className="font-semibold">{request.parentName}</strong>, is a bonafide student of this university.
                </p>
                <p>
                    {studentDetails.gender === 'male' ? 'He' : 'She'} is pursuing a course in <strong className="font-semibold">{studentDetails.department}</strong>, admitted in the academic year <strong className="font-semibold">{getAcademicYear(studentDetails.batch)}</strong>.
                </p>
                <p>
                    As per our records, {studentDetails.gender === 'male' ? 'his' : 'her'} date of birth is <strong className="font-semibold">{new Date(studentDetails.dob).toLocaleDateString('en-GB')}</strong>.
                </p>
                 <p>
                    This certificate is issued upon the request of the student for the purpose of "{request.purpose}".
                </p>
                 <p className="pt-6">
                    We wish {studentDetails.gender === 'male' ? 'him' : 'her'} all the best in {studentDetails.gender === 'male' ? 'his' : 'her'} future endeavors.
                </p>
            </section>
            
            <footer className="pt-24 flex justify-between items-end">
                <div className="text-sm text-gray-500">
                    <p>Computer Generated Document.</p>
                     {printedOnTimestamp && (
                        <p>Printed On: {printedOnTimestamp}</p>
                    )}
                </div>
                 <div className="text-center">
                    <p className="border-t border-black pt-2 w-56 font-semibold">Registrar</p>
                    <p>{universityName}</p>
                </div>
            </footer>
          </div>
        </Card>
      </div>
    </div>
  )
}
