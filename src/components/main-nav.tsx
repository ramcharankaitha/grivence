
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  CheckCircle,
  Bell,
  FileText,
  Code,
  Users,
  ChevronDown,
  History,
  MessageSquare,
  AlertOctagon,
  Briefcase,
  ScanLine,
  Send,
  ShieldAlert,
  Archive,
  Database,
  ClipboardList,
  Eye,
  UserCheck,
  Award,
  Info,
  GraduationCap,
  FileBarChart,
  ShieldQuestion,
  BookOpen,
  Calendar,
  User,
  Bug,
  Ticket,
  Palette,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Role, User } from "@/lib/data";
import { getFacultyMappings, getUserByEmail } from "@/lib/storage";

interface MenuItem {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
  isSubMenu?: boolean;
  subMenuItems?: SubMenuItem[];
  isDynamic?: boolean; // To check if visibility depends on more than just role
}

interface SubMenuItem {
    href: string;
    label: string;
    roles: Role[];
}

const allMenuItems: MenuItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, roles: ['student', 'faculty', 'developer', 'admin', 'auditor', 'hod', 'dean', 'certification_officer'] },
  {
    href: "/requests",
    label: "Service Requests",
    icon: Briefcase,
    roles: ['student', 'faculty'],
    isSubMenu: true,
    subMenuItems: [
        { href: "/requests/new", label: "New Request", roles: ['student', 'faculty'] },
        { href: "/requests", label: "My Requests", roles: ['student', 'faculty'] },
    ]
  },
  { href: "/faculty/my-mentees", label: "My Mentees", icon: GraduationCap, roles: ['faculty'], isDynamic: true },
  { href: "/faculty/attendance", label: "Attendance", icon: UserCheck, roles: ['faculty'] },
  { href: "/course-registration", label: "Course Registration", icon: BookOpen, roles: ['student'] },
  { href: "/my-attendance", label: "My Attendance", icon: Calendar, roles: ['student'] },
  { href: "/exam-services", label: "Exam Services", icon: FileBarChart, roles: ['student'] },
  { href: "/virtual-id-card", label: "Virtual ID Card", icon: User, roles: ['student'] },
  {
    href: "/security",
    label: "Security",
    icon: ShieldAlert,
    roles: ['student', 'faculty', 'developer', 'admin', 'auditor', 'hod', 'dean', 'certification_officer'],
    isSubMenu: true,
    subMenuItems: [
        { href: "/login-history", label: "Login History", roles: ['student', 'faculty', 'developer', 'admin', 'auditor', 'hod', 'dean', 'certification_officer'] },
        { href: "/my-incidents", label: "My Reported Incidents", roles: ['student', 'faculty', 'developer', 'admin', 'auditor', 'hod', 'dean', 'certification_officer'] },
    ]
  },
  { href: "/approvals", label: "Approvals", icon: CheckCircle, roles: ['faculty', 'admin', 'hod', 'dean'] },
  { 
    href: "/hod", 
    label: "HOD", 
    icon: UserCheck, 
    roles: ['hod'],
    isSubMenu: true,
    subMenuItems: [
        { href: "/hod/monitoring", label: "Monitor Students", roles: ['hod'] },
        { href: "/hod/group-message", label: "Group Message", roles: ['hod'] },
    ]
  },
  { href: "/certification/bonafide", label: "Bonafide Certificates", icon: Award, roles: ['certification_officer'] },
  { href: "/verify", label: "Verify Document", icon: ScanLine, roles: ['student', 'faculty', 'developer', 'admin', 'auditor', 'hod', 'dean', 'certification_officer'] },
  { href: "/notifications", label: "Notifications", icon: Bell, roles: ['student', 'faculty', 'developer', 'admin', 'auditor', 'hod', 'dean', 'certification_officer'] },
  { 
    href: "/feedback", 
    label: "Feedback", 
    icon: MessageSquare, 
    roles: ['student', 'faculty'],
    isSubMenu: true,
    subMenuItems: [
        { href: "/feedback", label: "Submit Feedback", roles: ['student', 'faculty'] },
        { href: "/my-feedback", label: "My Submissions", roles: ['student', 'faculty'] },
    ]
  },
  { 
    href: "/grievance", 
    label: "Grievance", 
    icon: AlertOctagon, 
    roles: ['student', 'faculty', 'developer', 'admin', 'auditor', 'hod', 'dean', 'certification_officer'],
    isSubMenu: false
  },
   { 
    href: "/report", 
    label: "Confidential Report", 
    icon: ShieldQuestion, 
    roles: ['student', 'faculty', 'developer', 'admin', 'auditor', 'hod', 'dean', 'certification_officer'],
    isSubMenu: true,
    subMenuItems: [
        { href: "/grievance/report?type=harassment", label: "Report Harassment", roles: ['student', 'faculty', 'developer', 'admin', 'auditor', 'hod', 'dean', 'certification_officer'] },
        { href: "/grievance/report?type=posh", label: "Report POSH", roles: ['student', 'faculty', 'developer', 'admin', 'auditor', 'hod', 'dean', 'certification_officer'] },
        { href: "/grievance/report?type=ragging", label: "Report Ragging", roles: ['student', 'faculty', 'developer', 'admin', 'auditor', 'hod', 'dean', 'certification_officer'] },
    ]
  },
  { 
    href: "/admin", 
    label: "Admin", 
    icon: Users, 
    roles: ['admin', 'developer', 'auditor'],
    isSubMenu: true,
    subMenuItems: [
        { href: "/admin/user-management", label: "User Management", roles: ['admin', 'developer'] },
        { href: "/documents", label: "Document Repository", roles: ['admin', 'developer'] },
        { href: "/admin/send-notification", label: "Send Notification", roles: ['admin', 'developer'] },
        { href: "/admin/course-management", label: "Course Management", roles: ['admin', 'developer'] },
        { href: "/admin/course-registration-management", label: "Course Registration Management", roles: ['admin', 'developer'] },
        { href: "/admin/hall-ticket-release", label: "Hall Ticket Release", roles: ['admin', 'developer'] },
        { href: "/admin/branding", label: "Branding & Customization", roles: ['admin', 'developer'] },
        { href: "/admin/feedback-reports", label: "Feedback Reports", roles: ['admin', 'auditor'] },
        { href: "/admin/grievance-reports", label: "Grievance Reports", roles: ['admin', 'auditor'] },
        { href: "/admin/public-announcements", label: "Public Announcements", roles: ['admin', 'developer'] },
    ]
  },
  { 
    href: "/developer", 
    label: "Developer", 
    icon: Code, 
    roles: ['developer'],
    isSubMenu: true,
    subMenuItems: [
      { href: "/developer", label: "Developer Console", roles: ['developer'] },
      { href: "/debug", label: "Supabase Debug", icon: Bug, roles: ['developer'] },
    ]
  },
];

export function MainNav() {
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    if (!email) return;

    const user = getUserByEmail(email);
    setCurrentUser(user);

    if (user && user.allowedRoles) {
      const allowedRoles = new Set(user.allowedRoles);
      
      const filteredItems = allMenuItems.filter(item => 
        item.roles.some(role => allowedRoles.has(role))
      );

      // Special check for "My Mentees" and "Attendance" for faculty
      if (allowedRoles.has('faculty')) {
        const mappings = getFacultyMappings();
        const isAdvisor = Object.values(mappings).some(m => m.facultyId === email);
        if (!isAdvisor) {
          // Remove the mentee and attendance items if the faculty is not mapped to any groups
          setMenuItems(prev => prev.filter(item => 
            item.href !== '/faculty/my-mentees' && item.href !== '/faculty/attendance'
          ));
        }
      }

      setMenuItems(filteredItems);
    }
    
    // Logic to keep the correct parent menu open on page load
    const parentMenu = allMenuItems.find(item => 
      item.isSubMenu && 
      (pathname === item.href || item.subMenuItems?.some(sub => pathname.startsWith(sub.href.split('?')[0])))
    );
    if (parentMenu) {
        setOpenMenu(parentMenu.href);
    }
  }, [pathname]);

  if (!currentUser) {
    return null; 
  }

  const toggleMenu = (href: string) => {
    setOpenMenu(openMenu === href ? null : href);
  };

  const isSubMenuActive = (subItemHref: string) => {
    const [baseHref, query] = subItemHref.split('?');
    if (query) {
      // For links with queries, we need an exact match of the pathname and to check the query param
      if (typeof window !== 'undefined') {
        const searchParams = new URLSearchParams(window.location.search);
        return pathname === baseHref && searchParams.get('type') === query.split('=')[1];
      }
      return false;
    }
    // For links without queries, we can use startsWith
    return pathname.startsWith(baseHref);
  }

  return (
    <SidebarMenu>
      {menuItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          {item.isSubMenu ? (
            <>
               <SidebarMenuButton
                onClick={() => toggleMenu(item.href)}
                isActive={openMenu === item.href || item.subMenuItems?.some(sub => isSubMenuActive(sub.href))}
                tooltip={item.label}
              >
                <item.icon />
                <span>{item.label}</span>
                <ChevronDown className={`ml-auto h-4 w-4 transform transition-transform ${openMenu === item.href ? 'rotate-180' : ''}`} />
              </SidebarMenuButton>
              {openMenu === item.href && (
                <SidebarMenuSub>
                  {item.subMenuItems?.map((subItem) => (
                     currentUser.allowedRoles?.some(role => subItem.roles.includes(role)) &&
                    <SidebarMenuSubItem key={subItem.href}>
                      <SidebarMenuSubButton asChild isActive={isSubMenuActive(subItem.href)}>
                        <Link href={subItem.href}>{subItem.label}</Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              )}
            </>
          ) : (
            <SidebarMenuButton
              asChild
              isActive={pathname === item.href}
              tooltip={item.label}
            >
              <Link href={item.href}>
                <item.icon />
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          )}
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
