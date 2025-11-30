"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getStudentByEmail, getStaffByEmail, getFacultyMappings, getUserByEmail } from "@/lib/storage";
import { KeyRound } from "lucide-react";
import Link from "next/link";
import type { User, Student, Staff, StudentProfile } from "@/lib/data";

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [staffProfile, setStaffProfile] = useState<Staff | null>(null);
  const [facultyAdvisor, setFacultyAdvisor] = useState<Staff | null>(null);
  const router = useRouter();

  useEffect(() => {
    const userEmail = localStorage.getItem("userEmail");

    if (!userEmail) {
      router.push("/login");
      return;
    }

    // Fetch user safely
    const fetchedUser = getUserByEmail(userEmail);
    if (!fetchedUser) {
      router.push("/login");
      return;
    }
    setUser(fetchedUser);

    if (fetchedUser.role === "student") {
      const studentData = getStudentByEmail(userEmail);
      if (studentData?.current) {
        setStudentProfile(studentData.current);

        const mappings = getFacultyMappings();
        const groupKey = `${studentData.current.department?.toUpperCase() || ""}-${studentData.current.section || ""}`;
        const advisorMapping = mappings[groupKey];

        if (advisorMapping?.facultyId) {
          const advisor = getStaffByEmail(advisorMapping.facultyId);
          if (advisor) setFacultyAdvisor(advisor);
        }
      }
    } else {
      const staffData = getStaffByEmail(userEmail);
      if (staffData?.current) setStaffProfile(staffData);
    }
  }, [router]);

  if (!user) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold font-headline">My Profile</h1>
        <p className="text-muted-foreground">Loading user data...</p>
      </div>
    );
  }

  const avatarFallback =
    user.name?.split(" ").map((n) => n[0]).join("").toUpperCase() || "U";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Profile</h1>
        <p className="text-muted-foreground">
          View and manage your personal information.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>User Profile</CardTitle>
            <CardDescription>This is your profile information.</CardDescription>
          </div>
          <Button asChild variant="outline" className="mt-4 md:mt-0">
            <Link href="/profile/change-password">
              <KeyRound className="mr-2 h-4 w-4" />
              Change Password
            </Link>
          </Button>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col md:flex-row items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage
                src={
                  studentProfile?.photoUrl ||
                  staffProfile?.current?.photoUrl ||
                  `https://placehold.co/100x100.png?text=${avatarFallback}`
                }
                alt={user.name}
                data-ai-hint="person portrait"
              />
              <AvatarFallback>{avatarFallback}</AvatarFallback>
            </Avatar>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 flex-1 text-sm">
              <div>
                <span className="font-semibold text-muted-foreground block">
                  Name
                </span>{" "}
                {user.name}
              </div>
              <div>
                <span className="font-semibold text-muted-foreground block">
                  Email
                </span>{" "}
                {user.email}
              </div>
              <div>
                <span className="font-semibold text-muted-foreground block">
                  User ID
                </span>{" "}
                {user.userId}
              </div>
              <div>
                <span className="font-semibold text-muted-foreground block">
                  Role
                </span>{" "}
                <span className="capitalize">
                  {user.role?.replace(/_/g, " ")}
                </span>
              </div>

              {studentProfile && (
                <>
                  <div>
                    <span className="font-semibold text-muted-foreground block">
                      Registration No.
                    </span>{" "}
                    {studentProfile.regNo}
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground block">
                      Department
                    </span>{" "}
                    {studentProfile.department?.toUpperCase() || ""}
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground block">
                      Batch
                    </span>{" "}
                    {studentProfile.batch}
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground block">
                      Section
                    </span>{" "}
                    {studentProfile.section}
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground block">
                      Address
                    </span>{" "}
                    {studentProfile.address}
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground block">
                      Phone
                    </span>{" "}
                    {studentProfile.phone}
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground block">
                      Faculty Advisor
                    </span>{" "}
                    {facultyAdvisor
                      ? `${facultyAdvisor.current?.name || "N/A"} (${
                          facultyAdvisor.current?.email || "N/A"
                        })`
                      : "Not Assigned"}
                  </div>
                </>
              )}

              {staffProfile && staffProfile.current && (
                <>
                  <div>
                    <span className="font-semibold text-muted-foreground block">
                      Employee Code
                    </span>{" "}
                    {staffProfile.current.empCode}
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground block">
                      Department
                    </span>{" "}
                    <span className="capitalize">
                      {staffProfile.current.department || ""}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground block">
                      School / Office
                    </span>{" "}
                    {staffProfile.current.school}
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground block">
                      Designation
                    </span>{" "}
                    {staffProfile.current.designation}
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground block">
                      Phone
                    </span>{" "}
                    {staffProfile.current.phone}
                  </div>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
