

import type { LucideIcon } from 'lucide-react';
import { CheckCircle, Clock, FileText, Send, XCircle, UserX, ShieldQuestion } from 'lucide-react';

export interface SlaData {
  name: string;
  value: number;
  fill: string;
}

export interface RequestTypeData {
    name: string;
    value: number;
    fill: string;
}

export type Role = 'student' | 'faculty' | 'developer' | 'admin' | 'auditor' | 'hod' | 'dean' | 'certification_officer';

export interface Versioned<T> {
    email: string;
    current: T;
    versions: {
        timestamp: string;
        data: T;
    }[];
}

export interface UserProfile {
    name: string;
    photoUrl?: string;
    phone: string;
    dob: string;
    gender: "male" | "female" | "other";
}

export interface StudentProfile extends UserProfile {
    username: string;
    regNo: string;
    section: string;
    department: string;
    batch: string;
    residence: "hosteler" | "dayscholar";
    address: string;
    email: string;
}

export interface StaffProfile extends UserProfile {
    empCode: string;
    designation: string;
    department: string;
    school: string;
    accommodation: "quaters" | "outside";
}


export interface User {
    name: string;
    userId: string; 
    email: string;
    role: Role;
    password?: string;
    // These would be populated from the onboarding forms in a real app
    batch?: string;
    section?: string;
    department?: string;
    // For role switching
    defaultRole?: Role;
    allowedRoles?: Role[];
    onHold?: boolean;
    holdReason?: string;
    // Versioning for the core user object itself
    versions?: { timestamp: string; data: Omit<User, 'versions'> }[];
}

export type Student = Versioned<StudentProfile>;
export type Staff = Versioned<StaffProfile>;


export interface WorkflowStep {
    role: string;
    status: 'Pending' | 'Approved' | 'Rejected' | 'Not Started';
    approverId?: string;
    approverName?: string;
    timestamp?: string;
    rejectionReason?: string;
}

export interface WorkflowHistoryLog {
    timestamp: string;
    changedBy: string; // User's name or role
    changeDescription: string; // e.g., "Added HOD to workflow", "Removed Dean"
}

// These interfaces are now primarily for type-checking and are no longer the source of data.
export interface UserRequest {
    id: string;
    requestType: string;
    reason?: string;
    subject?: string;
    requestText?: string;
    dates?: { from: Date; to?: Date };
    studentId: string;
    studentName: string;
    status: 'Approved' | 'Pending' | 'Rejected';
    createdAt: string;
    updatedAt: string;
    approverId?: string;
    approverName?: string;
    approvalTimestamp?: string;
    signatureId?: string;
    attachmentUrl?: string; // To store the base64 data URL of the file
    attachmentName?: string; // To store the original file name
    eventName?: string;
    eventPlace?: string;
    dateFrom?: string;
    dateTo?: string;
    rejectionReason?: string;
    // Bonafide specific fields
    purpose?: 'Loan' | 'Passport' | 'Visa' | 'Travel' | 'Other';
    parentName?: string;
    parentRelation?: 'S/o' | 'D/o' | 'M/o' | 'G/o';
    workflow?: WorkflowStep[];
    workflowHistory?: WorkflowHistoryLog[];
}

export interface ApprovalItem extends UserRequest {}

export type NotificationType = 
    | 'general'
    | 'request_approved'
    | 'request_rejected'
    | 'request_pending'
    | 'new_request_for_you'
    | 'policy_update'
    | 'security_report'
    | 'security_resolved';

export interface NotificationItem {
    id: string;
    message: string;
    timestamp: string;
    read: boolean;
    type: NotificationType;
    senderName?: string;
    // Targeting properties
    targetRole?: User['role'];
    targetBatch?: string;
    targetSection?: string;
    targetDepartment?: string;
    targetUser?: string; // for direct user notifications
}

export interface PublicNotification {
    id: string;
    title: string;
    message: string;
    createdAt: string;
}


export interface LoginHistoryEntry {
    id: string;
    ip: string;
    location: string;
    time: string;
    status: 'Success' | 'Failed';
    activity: string;
    api: string;
    userId: string;
    userEmail: string;
    device?: string;
    browser?: string;
}

export interface VerificationLog {
    id: string;
    documentId: string;
    scannerId: string;
    scannerName: string;
    scanTimestamp: string;
}

export type IncidentStatus = 'reported' | 'resolved' | 'feedback_submitted' | 'appealed';

export interface Incident {
  status: IncidentStatus;
  incidentId: string;
  log: LoginHistoryEntry;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface FeedbackQuestion {
  id: string;
  text: string;
  type: 'rating' | 'text' | 'select';
  options?: string[]; // For select type
}

export interface FeedbackSurvey {
  id: string;
  title: string;
  description: string;
  questions: FeedbackQuestion[];
}

export interface FeedbackSubmission {
  id: string;
  surveyId: string;
  surveyTitle: string;
  userId: string;
  userName: string;
  submittedAt: string;
  answers: {
    questionId: string;
    questionText: string;
    answer: string | number;
  }[];
}

export interface BrandingSettings {
    name: string;
    headerText?: string;
    headerImageUrl?: string;
    footerText?: string;
}

export interface EmailSettings {
    serviceType: 'app_password' | 'smtp';
    email: string;
    passcode?: string;
    smtpServer?: string;
    smtpPort?: number;
    smtpUsername?: string;
    smtpPassword?: string;
    encryption?: 'none' | 'ssl' | 'starttls';
}

export interface GrievanceField {
    id: string;
    label: string;
    type: 'text' | 'textarea' | 'select' | 'service_request_picker';
    required: boolean;
    options?: string[];
}

export interface GrievanceType {
    id: string;
    name: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    fields: GrievanceField[];
}

export interface GrievanceSubmission {
    id: string;
    userId?: string; // Optional for anonymous
    userName?: string; // Optional for anonymous
    grievanceTypeId: string;
    grievanceTypeName: string;
    severity: GrievanceType['severity'];
    status: 'Submitted' | 'In-Review' | 'Resolved';
    submittedAt: string;
    data: Record<string, any>; // Key-value pairs from the dynamic form
    isAnonymous: boolean;
}

export interface FaqItem {
    id: string;
    question: string;
    answer: string;
    keywords: string[];
}

export interface AttendanceRecord {
    id: string;
    studentId: string;
    studentName: string;
    studentRegNo: string;
    courseId: string;
    courseCode: string;
    courseName: string;
    subject: string;
    date: string;
    status: 'Present' | 'Absent' | 'Late';
    leaveType?: 'On Duty' | 'Medical Leave' | 'Restricted Holiday' | 'Extra Class' | 'Personal Leave';
    markedBy: string; // Faculty email
    markedAt: string;
    method: 'manual' | 'server' | 'qr' | 'voluntary';
    remarks?: string;
    qrCode?: string; // For QR-based attendance
    isExtraClass?: boolean;
}

export interface AttendanceSession {
    id: string;
    facultyId: string;
    subject: string;
    date: string;
    startTime: string;
    endTime?: string;
    qrCode?: string;
    isActive: boolean;
    totalStudents: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
}

export interface Course {
    id: string;
    courseCode: string;
    courseName: string;
    credits: number;
    facultyId: string;
    facultyName: string;
    department: string;
    batch: string;
    year: number;
    section: string;
    classroom: string;
    schedule: {
        day: string;
        startTime: string;
        endTime: string;
    }[];
    maxStudents: number;
    currentEnrollment: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CourseRegistration {
    id: string;
    studentId: string;
    studentName: string;
    studentRegNo: string;
    courseId: string;
    courseCode: string;
    courseName: string;
    facultyId: string;
    facultyName: string;
    classroom: string;
    department: string;
    batch: string;
    year: number;
    section: string;
    regulation: string;
    registeredAt: string;
    status: 'registered' | 'dropped' | 'completed';
    grade?: string;
    remarks?: string;
}

export interface ExamHallTicket {
    id: string;
    studentId: string;
    studentName: string;
    studentRegNo: string;
    examName: string;
    examDate: string;
    examTime: string;
    examCenter: string;
    hallNumber: string;
    seatNumber: string;
    courseCode: string;
    courseName: string;
    semester: string;
    academicYear: string;
    generatedAt: string;
    isActive: boolean;
}

export interface SeatingArrangement {
    id: string;
    examId: string;
    examName: string;
    examDate: string;
    examTime: string;
    hallNumber: string;
    totalSeats: number;
    occupiedSeats: number;
    students: {
        seatNumber: string;
        studentId: string;
        studentName: string;
        studentRegNo: string;
        courseCode: string;
    }[];
    createdBy: string;
    createdAt: string;
}

export interface ExamTimetable {
    id: string;
    examName: string;
    semester: string;
    academicYear: string;
    startDate: string;
    endDate: string;
    courses: {
        courseId: string;
        courseCode: string;
        courseName: string;
        examDate: string;
        examTime: string;
        duration: number; // in minutes
        hallNumber: string;
        facultyId: string;
        facultyName: string;
    }[];
    isActive: boolean;
    createdBy: string;
    createdAt: string;
}

export interface VirtualIDCard {
    id: string;
    studentId: string;
    studentName: string;
    studentRegNo: string;
    department: string;
    batch: string;
    year: number;
    section: string;
    photoUrl?: string;
    bloodGroup?: string;
    phoneNumber?: string;
    email: string;
    address?: string;
    emergencyContact?: string;
    validFrom: string;
    validTo: string;
    isActive: boolean;
    customHTML?: string; // Admin customizable HTML template
    generatedAt: string;
}

export interface AttendanceSummary {
    courseId: string;
    courseCode: string;
    courseName: string;
    classesConducted: number;
    classesAttended: number;
    leaveTypes: {
        'On Duty': number;
        'Medical Leave': number;
        'Restricted Holiday': number;
        'Extra Class': number;
        'Personal Leave': number;
    };
    attendancePercentage: number;
    lastUpdated: string;
}

export const getGrievanceTypeName = (id: string) => {
    switch(id) {
        case 'harassment': return 'Harassment Report';
        case 'posh': return 'POSH Report';
        case 'ragging': return 'Ragging Report';
        default: return 'Confidential Report';
    }
}


export const getStatusClass = (status: UserRequest['status'] | IncidentStatus | WorkflowStep['status']) => {
    switch (status) {
      case 'Approved': return 'text-green-700 bg-green-50 border-green-200 dark:text-green-300 dark:bg-green-900/20 dark:border-green-800';
      case 'Pending': return 'text-yellow-700 bg-yellow-50 border-yellow-200 dark:text-yellow-300 dark:bg-yellow-900/20 dark:border-yellow-800';
      case 'Rejected': return 'text-red-700 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-900/20 dark:border-red-800';
      case 'reported': return 'text-yellow-700 bg-yellow-50 border-yellow-200 dark:text-yellow-300 dark:bg-yellow-900/20 dark:border-yellow-800';
      case 'resolved': return 'text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-300 dark:bg-blue-900/20 dark:border-blue-800';
      case 'appealed': return 'text-red-700 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-900/20 dark:border-red-800';
      case 'feedback_submitted': return 'text-green-700 bg-green-50 border-green-200 dark:text-green-300 dark:bg-green-900/20 dark:border-green-800';
      case 'Not Started': return 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700';
      default: return 'bg-secondary text-secondary-foreground';
    }
};

// This function is no longer needed as SLA is not part of the base request object anymore.
// Keeping it to avoid breaking other components that might still reference it temporarily.
export const getSlaClass = (sla: string) => {
    if (!sla) return 'bg-secondary text-secondary-foreground';
    if (sla.toLowerCase().includes('breached')) return 'text-red-700 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-900/20 dark:border-red-800';
    if (sla.toLowerCase().includes('hour') || sla.toLowerCase().includes('near')) return 'text-yellow-700 bg-yellow-50 border-yellow-200 dark:text-yellow-300 dark:bg-yellow-900/20 dark:border-yellow-800';
    if (sla.toLowerCase().includes('on time')) return 'text-green-700 bg-green-50 border-green-200 dark:text-green-300 dark:bg-green-900/20 dark:border-green-800';
    return 'bg-secondary text-secondary-foreground';
};

export interface BrandingSettings {
    logoUrl: string;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    fontFamily: string;
    headerText: string;
    footerText: string;
    designedBy: string;
    customCSS: string;
    customHTML: string;
    theme: 'light' | 'dark';
}
