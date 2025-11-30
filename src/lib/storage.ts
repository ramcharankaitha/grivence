

import type { UserRequest, VerificationLog, User, NotificationItem, Student, Staff, LoginHistoryEntry, Incident, FeedbackSurvey, FeedbackSubmission, BrandingSettings, EmailSettings, Role, PublicNotification, GrievanceType, GrievanceSubmission, Versioned, StudentProfile, StaffProfile, FaqItem, AttendanceRecord, AttendanceSession, Course, CourseRegistration, ExamHallTicket, SeatingArrangement, ExamTimetable, VirtualIDCard, AttendanceSummary } from './data';
import type { Workflow } from '@/app/developer/workflow-configurator';
import { roleDetails } from '@/components/user-nav';

const REQUESTS_KEY = 'rsj_requests';
const VERIFICATION_LOG_KEY = 'rsj_verification_log';
const USERS_KEY = 'rsj_users';
const NOTIFICATIONS_KEY = 'rsj_notifications';
const STUDENTS_KEY = 'rsj_students';
const STAFF_KEY = 'rsj_staff';
const LOGIN_HISTORY_KEY = 'rsj_login_history';
const INCIDENTS_KEY = 'reportedIncidents';
const FEEDBACK_SURVEYS_KEY = 'rsj_feedback_surveys';
const FEEDBACK_SUBMISSIONS_KEY = 'rsj_feedback_submissions';
const FACULTY_MAPPING_KEY = 'rsj_faculty_mapping';
const BRANDING_KEY = 'rsj_branding';
const EMAIL_SETTINGS_KEY = 'rsj_email_settings';
const PUBLIC_NOTIFICATIONS_KEY = 'rsj_public_notifications';
const GRIEVANCE_TYPES_KEY = 'rsj_grievance_types';
const GRIEVANCE_SUBMISSIONS_KEY = 'rsj_grievance_submissions';
const WORKFLOWS_KEY = 'appWorkflows';
const FAQ_KB_KEY = 'rsj_faq_kb';
const ATTENDANCE_RECORDS_KEY = 'rsj_attendance_records';
const ATTENDANCE_SESSIONS_KEY = 'rsj_attendance_sessions';
const COURSES_KEY = 'rsj_courses';
const COURSE_REGISTRATIONS_KEY = 'rsj_course_registrations';
const EXAM_HALL_TICKETS_KEY = 'rsj_exam_hall_tickets';
const SEATING_ARRANGEMENTS_KEY = 'rsj_seating_arrangements';
const EXAM_TIMETABLES_KEY = 'rsj_exam_timetables';
const VIRTUAL_ID_CARDS_KEY = 'rsj_virtual_id_cards';
const ATTENDANCE_SUMMARIES_KEY = 'rsj_attendance_summaries';
const BRANDING_SETTINGS_KEY = 'rsj_branding_settings';

// Migration mapping from old keys to new keys
const KEY_MIGRATION_MAP: Record<string, string> = {
    'netlink_requests': REQUESTS_KEY,
    'netlink_verification_log': VERIFICATION_LOG_KEY,
    'netlink_users': USERS_KEY,
    'netlink_notifications': NOTIFICATIONS_KEY,
    'netlink_students': STUDENTS_KEY,
    'netlink_staff': STAFF_KEY,
    'netlink_login_history': LOGIN_HISTORY_KEY,
    'netlink_feedback_surveys': FEEDBACK_SURVEYS_KEY,
    'netlink_feedback_submissions': FEEDBACK_SUBMISSIONS_KEY,
    'netlink_faculty_mapping': FACULTY_MAPPING_KEY,
    'netlink_branding': BRANDING_KEY,
    'netlink_email_settings': EMAIL_SETTINGS_KEY,
    'netlink_public_notifications': PUBLIC_NOTIFICATIONS_KEY,
    'netlink_grievance_types': GRIEVANCE_TYPES_KEY,
    'netlink_grievance_submissions': GRIEVANCE_SUBMISSIONS_KEY,
    'netlink_faq_kb': FAQ_KB_KEY,
    'netlink_attendance_records': ATTENDANCE_RECORDS_KEY,
    'netlink_attendance_sessions': ATTENDANCE_SESSIONS_KEY,
    'netlink_courses': COURSES_KEY,
    'netlink_course_registrations': COURSE_REGISTRATIONS_KEY,
    'netlink_exam_hall_tickets': EXAM_HALL_TICKETS_KEY,
    'netlink_seating_arrangements': SEATING_ARRANGEMENTS_KEY,
    'netlink_exam_timetables': EXAM_TIMETABLES_KEY,
    'netlink_virtual_id_cards': VIRTUAL_ID_CARDS_KEY,
    'netlink_attendance_summaries': ATTENDANCE_SUMMARIES_KEY,
    'netlink_branding_settings': BRANDING_SETTINGS_KEY,
};

// Migration function to copy data from old keys to new keys
const migrateStorageKeys = (): void => {
    if (typeof window === 'undefined') return;
    
    const migrationFlag = 'rsj_migration_completed';
    if (localStorage.getItem(migrationFlag)) {
        return; // Migration already completed
    }

    let migrated = false;
    for (const [oldKey, newKey] of Object.entries(KEY_MIGRATION_MAP)) {
        const oldValue = localStorage.getItem(oldKey);
        const newValue = localStorage.getItem(newKey);
        
        // If old key exists and new key doesn't, migrate the data
        if (oldValue && !newValue) {
            try {
                localStorage.setItem(newKey, oldValue);
                migrated = true;
                console.log(`Migrated data from ${oldKey} to ${newKey}`);
            } catch (error) {
                console.error(`Failed to migrate ${oldKey} to ${newKey}:`, error);
            }
        }
    }

    if (migrated) {
        // Mark migration as completed
        localStorage.setItem(migrationFlag, 'true');
        console.log('Storage migration completed: netlink_* keys migrated to rsj_* keys');
    }
};

// Run migration on module load (browser only)
if (typeof window !== 'undefined') {
    migrateStorageKeys();
}

// Super-simple proof-of-concept encryption.
// In a real application, this would be a major security risk.
// A proper implementation would use a robust library like CryptoJS
// and would manage keys securely, likely involving a backend service.
const ENCRYPTION_KEY = 'SECRET_PROTOTYPE_KEY';

const encrypt = (text: string): string => {
  try {
    if (typeof btoa === 'undefined') {
      // Basic implementation for Node.js environment (server-side)
      return Buffer.from(text).toString('base64');
    }
    // Browser environment
    return btoa(text);
  } catch (e) {
    console.error("Encryption failed", e);
    return text; // Fallback to plain text
  }
};

const decrypt = (encryptedText: string): string => {
  try {
    if (typeof atob === 'undefined') {
       // Basic implementation for Node.js environment (server-side)
      return Buffer.from(encryptedText, 'base64').toString('utf8');
    }
    // Browser environment
    return atob(encryptedText);
  } catch (e) {
    // This handles legacy unencrypted data.
    return encryptedText;
  }
};


// === Generic Storage Functions ===
const getItem = <T>(key: string, defaultValue: T): T => {
    if (typeof window === 'undefined') return defaultValue;
    
    // First try the new key
    let storedValue = localStorage.getItem(key);
    
    // If not found, check for old key (backward compatibility)
    if (!storedValue) {
        const oldKey = Object.keys(KEY_MIGRATION_MAP).find(
            old => KEY_MIGRATION_MAP[old] === key
        );
        if (oldKey) {
            storedValue = localStorage.getItem(oldKey);
            // If found in old key, migrate it to new key
            if (storedValue) {
                try {
                    localStorage.setItem(key, storedValue);
                    console.log(`Auto-migrated ${oldKey} to ${key}`);
                } catch (error) {
                    console.error(`Failed to auto-migrate ${oldKey} to ${key}:`, error);
                }
            }
        }
    }
    
    if (!storedValue) return defaultValue;
    
    try {
        const decryptedValue = decrypt(storedValue);
        // Added check to prevent parsing "undefined" or null
        if (decryptedValue === "undefined" || decryptedValue === null) {
            return defaultValue;
        }
        return JSON.parse(decryptedValue);
    } catch (e) {
        try {
            // This is the fallback for handling legacy unencrypted data.
            return JSON.parse(storedValue);
        } catch (jsonError) {
             console.error(`Failed to parse stored value for key "${key}"`, jsonError);
             return defaultValue;
        }
    }
};

const setItem = <T>(key: string, value: T) => {
    if (typeof window === 'undefined') return;
    try {
        const stringifiedValue = JSON.stringify(value);
        const encryptedValue = encrypt(stringifiedValue);
        localStorage.setItem(key, encryptedValue);
    } catch (e) {
        console.error(`Failed to encrypt and set item for key "${key}"`, e);
    }
};

// === FAQ Knowledge Base Functions ===
const initializeDefaultFaq = (): FaqItem[] => {
    const defaultFaq: FaqItem[] = [
        {
            id: 'faq-1',
            question: "How do I log in?",
            keywords: ["login", "log in", "signin", "sign in"],
            answer: "On the login page, you can select your user profile from the dropdown list. This is a simplified login for this prototype version of the application. In a real application, you would use a username and password."
        },
        {
            id: 'faq-2',
            question: "How do I submit a service request?",
            keywords: ["request", "submit", "apply", "leave", "bonafide"],
            answer: "After logging in, go to 'Service Requests' > 'New Request'. Fill out the form for the type of request you need (like leave, bonafide certificates, etc.). You can even use an AI assistant to help you proofread it before submitting."
        },
        {
            id: 'faq-3',
            question: "How can I track my request status?",
            keywords: ["track", "status"],
            answer: "You can track the status of your submissions by navigating to 'Service Requests' > 'My Requests' after you log in."
        },
        {
            id: 'faq-4',
            question: "How can I report a security incident?",
            keywords: ["security", "history", "unauthorized", "incident"],
            answer: "You can view your recent login activity on the 'Login History' page. If you see a login attempt you don't recognize, you can click the 'Investigate' button and then 'Report this Log' to create a security incident."
        },
        {
            id: 'faq-5',
            question: "Where can I change my password?",
            keywords: ["password", "reset"],
            answer: "You can change your password by logging in and going to the 'Profile' page. You'll find a 'Change Password' button there."
        },
        {
            id: 'faq-6',
            question: "Who do I contact for help?",
            keywords: ["support", "contact", "help"],
            answer: "For technical support with the RSJ portal, please email support@rsj.edu."
        }
    ];
    setItem(FAQ_KB_KEY, defaultFaq);
    localStorage.setItem('faq_initialized', 'true');
    return defaultFaq;
};

export const getFaqKnowledgeBase = (): FaqItem[] => {
    if (typeof window === 'undefined') return [];
    let faq = getItem<FaqItem[]>(FAQ_KB_KEY, []);
    if (faq.length === 0 && !localStorage.getItem('faq_initialized')) {
        return initializeDefaultFaq();
    }
    return faq;
};

export const saveFaqKnowledgeBase = (faq: FaqItem[]) => {
    setItem(FAQ_KB_KEY, faq);
};


// === Workflow Functions ===
export const getWorkflows = (): Workflow[] => {
    const initialWorkflows: Workflow[] = [
        { id: 'leave', title: "Leave Request Workflow", steps: ['Faculty Advisor', 'Head of Department', 'Admin'], sla: 5 },
        { id: 'medical', title: "Medical Claim Workflow", steps: ['Admin', 'Accounts Department'], sla: 3 },
        { id: 'on-duty', title: "On-Duty Request Workflow", steps: ['Faculty Advisor', 'HOD'], sla: 2 },
        { id: 'bonafide', title: "Bonafide Certificate Workflow", steps: ['Certification Officer'], sla: 7 },
        { id: 'grievance', title: "Grievance Redressal Workflow", steps: ['Faculty Advisor', 'HOD', 'Dean'], sla: 14 },
        { id: 'other', title: "Other Request Workflow", steps: ['Admin'], sla: 7 }
    ];
    return getItem<Workflow[]>(WORKFLOWS_KEY, initialWorkflows);
};


// === Grievance Functions ===
const initializeDefaultGrievanceTypes = (): GrievanceType[] => {
    const defaultTypes: GrievanceType[] = [
        {
            id: 'service_request_issue',
            name: 'Issue with a Service Request',
            severity: 'medium',
            fields: [
                { id: 'service_request_id', label: 'Reference Service Request ID', type: 'service_request_picker', required: true, options: [] },
                { id: 'issue_description', label: 'Description of Issue', type: 'textarea', required: true, options: [] }
            ]
        },
        {
            id: 'faculty_complaint',
            name: 'Complaint about a Faculty Member',
            severity: 'high',
            fields: [
                { id: 'faculty_name', label: 'Name of Faculty Member', type: 'text', required: true, options: [] },
                { id: 'complaint_details', label: 'Detailed Complaint', type: 'textarea', required: true, options: [] }
            ]
        },
        {
            id: 'miscellaneous',
            name: 'Miscellaneous',
            severity: 'high',
            fields: [
                 { id: 'grievance_details', label: 'Detailed Grievance Description', type: 'textarea', required: true, options: [] }
            ]
        }
    ];
    setItem(GRIEVANCE_TYPES_KEY, defaultTypes);
    localStorage.setItem('grievance_types_initialized', 'true');
    return defaultTypes;
}

export const getGrievanceTypes = (): GrievanceType[] => {
    if (typeof window === 'undefined') return [];
    let types = getItem<GrievanceType[]>(GRIEVANCE_TYPES_KEY, []);
    if (types.length === 0 && !localStorage.getItem('grievance_types_initialized')) {
        return initializeDefaultGrievanceTypes();
    }
    return types;
}

export const saveGrievanceTypes = (types: GrievanceType[]) => {
    setItem(GRIEVANCE_TYPES_KEY, types);
};

export const saveGrievance = (submission: GrievanceSubmission) => {
    const submissions = getItem<GrievanceSubmission[]>(GRIEVANCE_SUBMISSIONS_KEY, []);
    submissions.push(submission);
    setItem(GRIEVANCE_SUBMISSIONS_KEY, submissions);
};

export const getAllGrievances = (): GrievanceSubmission[] => {
    return getItem<GrievanceSubmission[]>(GRIEVANCE_SUBMISSIONS_KEY, []);
};


// === Public Notification Functions ===

export const getPublicNotifications = (): PublicNotification[] => {
    const notifications = getItem<PublicNotification[]>(PUBLIC_NOTIFICATIONS_KEY, []);
    return notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const savePublicNotification = (notification: Omit<PublicNotification, 'id' | 'createdAt'>) => {
    const notifications = getPublicNotifications();
    const newNotification: PublicNotification = {
        ...notification,
        id: `PUB-${Date.now()}`,
        createdAt: new Date().toISOString(),
    };
    notifications.unshift(newNotification);
    setItem(PUBLIC_NOTIFICATIONS_KEY, notifications);
};

export const deletePublicNotification = (id: string) => {
    let notifications = getPublicNotifications();
    notifications = notifications.filter(n => n.id !== id);
    setItem(PUBLIC_NOTIFICATIONS_KEY, notifications);
};


// === User Functions ===

const initializeDefaultUsers = (): User[] => {
    const developerRole: Role = 'developer';
    const adminRole: Role = 'admin';
    const certOfficerRole: Role = 'certification_officer';
    const facultyRole: Role = 'faculty';
    const devDetails = roleDetails[developerRole];
    const adminDetails = roleDetails[adminRole];
    const certDetails = roleDetails[certOfficerRole];
    
    const defaultUsers: User[] = [
      {
        name: devDetails.name,
        userId: devDetails.email,
        email: devDetails.email,
        password: "123",
        role: developerRole,
        defaultRole: developerRole,
        allowedRoles: Object.keys(roleDetails) as Role[]
      },
       {
        name: adminDetails.name,
        userId: adminDetails.email,
        email: adminDetails.email,
        password: "123",
        role: adminRole,
        defaultRole: adminRole,
        allowedRoles: [adminRole, 'student', 'faculty']
      },
      {
        name: certDetails.name,
        userId: certDetails.email,
        email: certDetails.email,
        password: "123",
        role: certOfficerRole,
        defaultRole: certOfficerRole,
        allowedRoles: [certOfficerRole]
      },
      {
        name: "Dr. John Smith",
        userId: "john.smith@netlink.edu",
        email: "john.smith@netlink.edu",
        password: "123",
        role: facultyRole,
        defaultRole: facultyRole,
        allowedRoles: [facultyRole],
        department: "Computer Science"
      },
      {
        name: "Dr. Sarah Johnson",
        userId: "sarah.johnson@netlink.edu",
        email: "sarah.johnson@netlink.edu",
        password: "123",
        role: facultyRole,
        defaultRole: facultyRole,
        allowedRoles: [facultyRole],
        department: "Information Technology"
      },
      // Add sample students
      {
        name: "Alice Johnson",
        userId: "alice.johnson@student.netlink.edu",
        email: "alice.johnson@student.netlink.edu",
        password: "123",
        role: 'student',
        defaultRole: 'student',
        allowedRoles: ['student']
      },
      {
        name: "Bob Smith",
        userId: "bob.smith@student.netlink.edu",
        email: "bob.smith@student.netlink.edu",
        password: "123",
        role: 'student',
        defaultRole: 'student',
        allowedRoles: ['student']
      },
      {
        name: "Charlie Brown",
        userId: "charlie.brown@student.netlink.edu",
        email: "charlie.brown@student.netlink.edu",
        password: "123",
        role: 'student',
        defaultRole: 'student',
        allowedRoles: ['student']
      }
    ];

    defaultUsers.forEach(user => saveUser(user)); // Use saveUser to ensure profiles are created

    // Create sample student profiles
    const sampleStudents: Student[] = [
        {
            email: "alice.johnson@student.netlink.edu",
            current: {
                username: "Alice Johnson",
                regNo: "CS2024001",
                department: "Computer Science",
                section: "A",
                batch: "2024",
                phone: "9876543210",
                address: "123 Main St, City",
                residence: "hosteler",
                email: "alice.johnson@student.netlink.edu",
                name: "Alice Johnson",
                dob: "2000-01-01",
                gender: "female"
            },
            versions: []
        },
        {
            email: "bob.smith@student.netlink.edu",
            current: {
                username: "Bob Smith",
                regNo: "CS2024002",
                department: "Computer Science",
                section: "A",
                batch: "2024",
                phone: "9876543212",
                address: "456 Oak St, City",
                residence: "dayscholar",
                email: "bob.smith@student.netlink.edu",
                name: "Bob Smith",
                dob: "2000-02-02",
                gender: "male"
            },
            versions: []
        },
        {
            email: "charlie.brown@student.netlink.edu",
            current: {
                username: "Charlie Brown",
                regNo: "IT2024001",
                department: "Information Technology",
                section: "B",
                batch: "2024",
                phone: "9876543214",
                address: "789 Pine St, City",
                residence: "hosteler",
                email: "charlie.brown@student.netlink.edu",
                name: "Charlie Brown",
                dob: "2000-03-03",
                gender: "male"
            },
            versions: []
        }
    ];

    // Save sample students
    sampleStudents.forEach(student => saveStudent(student));

    localStorage.setItem('users_initialized_v19', 'true');
    return getAllUsers();
};

export const getAllUsers = (): User[] => {
    if (typeof window === 'undefined') return [];
    let users = getItem<User[]>(USERS_KEY, []);
    if (users.length === 0 && !localStorage.getItem('users_initialized_v19')) {
        users = initializeDefaultUsers();
    }
    return users;
};

export const getUserById = (userId: string): User | null => {
    const users = getAllUsers();
    return users.find(u => u && u.userId && u.userId.toLowerCase() === userId.toLowerCase()) || null;
}

export const getUserByEmail = (email: string): User | null => {
    const users = getAllUsers();
    return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
};

export const saveUser = (userToSave: User) => {
    let users = getItem<User[]>(USERS_KEY, []);
    const existingUserIndex = users.findIndex(u => u.email === userToSave.email);

    if (existingUserIndex > -1) {
        const existingUser = users[existingUserIndex];
        const { versions: _versions, ...dataToVersion } = existingUser;

        const newVersion = {
            timestamp: new Date().toISOString(),
            data: dataToVersion,
        };
        const updatedVersions = [newVersion];
        
        users[existingUserIndex] = { ...userToSave, versions: updatedVersions };
    } else {
        users.push({ ...userToSave, versions: [] });
    }

    setItem(USERS_KEY, users);

    // If the user is a staff member (not a student) and doesn't have a staff profile, create a default one.
    if (userToSave.role !== 'student' && !getStaffByEmail(userToSave.email)) {
        const defaultStaffProfile: Staff = {
            email: userToSave.email,
            current: {
                name: userToSave.name,
                empCode: `EMP-${Date.now().toString().slice(-4)}-${Math.random().toString(36).substr(2, 3)}`,
                designation: userToSave.role === 'faculty' ? 'Professor' : userToSave.role.replace(/_/g, ' '),
                department: userToSave.department || 'general',
                school: 'NetLink University',
                accommodation: 'outside',
                dob: new Date().toISOString().split('T')[0],
                phone: '0000000000',
                gender: 'other',
            },
            versions: [],
        };
        saveStaff(defaultStaffProfile);
    }
};


export const deleteUser = (email: string) => {
    let users = getAllUsers();
    users = users.filter(u => u.email !== email);
    setItem(USERS_KEY, users);

    // Also remove from student/staff lists if they exist there
    let students = getAllStudents();
    students = students.filter(s => s.email !== email);
    setItem(STUDENTS_KEY, students);

    let staff = getAllStaff();
    staff = staff.filter(s => s.email !== email);
    setItem(STAFF_KEY, staff);
};


// === Email Settings Functions ===
export const getEmailSettings = (): EmailSettings => {
    return getItem<EmailSettings>(EMAIL_SETTINGS_KEY, {
        serviceType: 'app_password',
        email: 'your-email@gmail.com',
        passcode: '',
        smtpServer: 'smtp.gmail.com',
        smtpPort: 587,
        encryption: 'starttls',
    });
};

export const saveEmailSettings = (settings: EmailSettings) => {
    setItem(EMAIL_SETTINGS_KEY, settings);
};


// === Branding Functions ===
export const getBranding = (): BrandingSettings => {
    return getItem<BrandingSettings>(BRANDING_KEY, {
        name: 'RSJ',
        headerText: 'RSJ University',
        headerImageUrl: '',
        footerText: `© ${new Date().getFullYear()} RSJ University. All Rights Reserved.`,
    });
};

export const saveBranding = (settings: BrandingSettings) => {
    setItem(BRANDING_KEY, settings);
};


// === Feedback Functions ===

const initializeDefaultSurveys = () => {
    const defaultSurveys: FeedbackSurvey[] = [
        {
            id: 'course-feedback-2024',
            title: 'Course Feedback - Fall 2024',
            description: 'Please provide your feedback on the courses you have taken this semester.',
            questions: [
                { id: 'q1', text: 'How would you rate the overall quality of the course content?', type: 'rating' },
                { id: 'q2', text: 'Was the instructor effective in teaching the material?', type: 'rating' },
                { id: 'q3', text: 'What aspects of the course did you find most valuable?', type: 'text' },
                { id: 'q4', text: 'What suggestions do you have for improving this course?', type: 'text' },
            ],
        },
        {
            id: 'infra-feedback-2024',
            title: 'Campus Infrastructure Feedback',
            description: 'Let us know your thoughts on the campus facilities and infrastructure.',
            questions: [
                { id: 'i1', text: 'Rate the cleanliness of the campus.', type: 'rating' },
                { id: 'i2', text: 'How would you rate the classroom facilities (desks, projectors, etc.)?', type: 'rating' },
                { id: 'i3', text: 'How satisfied are you with the library resources?', type: 'rating' },
                { id: 'i4', text: 'Are there any specific infrastructure areas that need improvement?', type: 'text' },
                { id: 'i5', text: 'Which facility do you use the most?', type: 'select', options: ['Library', 'Sports Complex', 'Cafeteria', 'Labs'] },
            ],
        },
    ];
    setItem(FEEDBACK_SURVEYS_KEY, defaultSurveys);
    localStorage.setItem('surveys_initialized', 'true');
    return defaultSurveys;
};

export const getFeedbackSurveys = (): FeedbackSurvey[] => {
    if (typeof window === 'undefined') return [];
    let surveys = getItem<FeedbackSurvey[]>(FEEDBACK_SURVEYS_KEY, []);
    if (surveys.length === 0 && !localStorage.getItem('surveys_initialized')) {
        return initializeDefaultSurveys();
    }
    return surveys;
};

export const saveFeedbackSurvey = (surveyToSave: FeedbackSurvey) => {
    const surveys = getFeedbackSurveys();
    const existingIndex = surveys.findIndex(s => s.id === surveyToSave.id);
    if (existingIndex > -1) {
        surveys[existingIndex] = surveyToSave;
    } else {
        surveys.push(surveyToSave);
    }
    setItem(FEEDBACK_SURVEYS_KEY, surveys);
};


export const getSurveyById = (id: string): FeedbackSurvey | null => {
    const surveys = getFeedbackSurveys();
    return surveys.find(s => s.id === id) || null;
};

export const saveFeedbackSubmission = (submission: FeedbackSubmission) => {
    const submissions = getAllFeedbackSubmissions();
    submissions.push(submission);
    setItem(FEEDBACK_SUBMISSIONS_KEY, submissions);
};

export const getAllFeedbackSubmissions = (): FeedbackSubmission[] => {
    return getItem<FeedbackSubmission[]>(FEEDBACK_SUBMISSIONS_KEY, []);
};

export const getSubmissionsByUserId = (userId: string): FeedbackSubmission[] => {
    const allSubmissions = getAllFeedbackSubmissions();
    return allSubmissions.filter(sub => sub.userId === userId);
};


// === Incident Functions ===

export const getAllIncidents = (): { [key: string]: Incident } => {
    return getItem<{ [key: string]: Incident }>(INCIDENTS_KEY, {});
};

export const getIncidentById = (id: string): Incident | null => {
    const allIncidents = getAllIncidents();
    const incident = Object.values(allIncidents).find(inc => inc.incidentId === id);
    return incident || null;
};

// === Login History Functions ===

export const getLoginHistory = (): LoginHistoryEntry[] => {
    const history = getItem<LoginHistoryEntry[]>(LOGIN_HISTORY_KEY, []);
    return history.sort((a,b) => new Date(b.time).getTime() - new Date(a.time).getTime());
};

export const saveLoginHistory = (entry: Omit<LoginHistoryEntry, 'id'| 'time'>) => {
    const history = getLoginHistory();
    const newEntry: LoginHistoryEntry = {
        ...entry,
        id: `LOG-${Date.now().toString().slice(-6)}`,
        time: new Date().toLocaleString(),
    };
    history.unshift(newEntry);
    setItem(LOGIN_HISTORY_KEY, history);
};


// === Request Functions ===

export const getAllRequests = (): UserRequest[] => {
  return getItem<UserRequest[]>(REQUESTS_KEY, []);
};

export const getUserRequests = (userEmail: string): UserRequest[] => {
    const allRequests = getAllRequests();
    return allRequests.filter(req => req.studentId === userEmail);
}

export const getCertificateRequests = (): UserRequest[] => {
    const allRequests = getAllRequests();
    return allRequests.filter(req => req.requestType === 'bonafide');
};


export const getRequestById = (id: string): UserRequest | null => {
  const requests = getAllRequests();
  return requests.find(req => req.id === id) || null;
};

export const saveRequest = (newRequest: UserRequest) => {
  const requests = getAllRequests();
  requests.unshift(newRequest);
  setItem(REQUESTS_KEY, requests);
};

export const updateRequest = (updatedRequest: UserRequest) => {
  let requests = getAllRequests();
  requests = requests.map(req => (req.id === updatedRequest.id ? updatedRequest : req));
  setItem(REQUESTS_KEY, requests);
};


// === Verification Log Functions ===

export const getVerificationLogs = (): VerificationLog[] => {
    return getItem<VerificationLog[]>(VERIFICATION_LOG_KEY, []);
}

export const saveVerificationLog = (log: VerificationLog) => {
    const logs = getVerificationLogs();
    logs.unshift(log); // Add to the beginning
    setItem(VERIFICATION_LOG_KEY, logs);
}


// === Notification Functions ===

export const getAllNotifications = (): NotificationItem[] => {
    return getItem<NotificationItem[]>(NOTIFICATIONS_KEY, []);
}

export const saveNotification = (notification: Omit<NotificationItem, 'id' | 'timestamp' | 'read' | 'type'> & {type?: NotificationItem['type']}) => {
    const notifications = getAllNotifications();
    const newNotification: NotificationItem = {
        id: `NOTIF-${Date.now()}`,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'general', // Default type
        ...notification,
    };
    notifications.unshift(newNotification); // Add new notifications to the top
    setItem(NOTIFICATIONS_KEY, notifications);
}

export const saveNotifications = (notificationsToSave: (Omit<NotificationItem, 'id' | 'timestamp' | 'read' | 'type'> & {type?: NotificationItem['type']})[]) => {
    const existingNotifications = getAllNotifications();
    const newNotifications: NotificationItem[] = notificationsToSave.map(n => ({
        id: `NOTIF-${Date.now()}-${Math.random()}`,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'general',
        ...n,
    }));
    const allNotifications = [...newNotifications, ...existingNotifications];
    setItem(NOTIFICATIONS_KEY, allNotifications);
};

export const getNotificationsForUser = (userEmail: string): NotificationItem[] => {
    const allNotifications = getAllNotifications();
    const user = getUserByEmail(userEmail);
    if (!user) return [];

    return allNotifications.filter(notif => {
        if (notif.targetUser === userEmail) return true;
        if (!notif.targetRole && !notif.targetBatch && !notif.targetDepartment && !notif.targetSection && !notif.targetUser) return true;
        if (notif.targetRole && notif.targetRole === user.role) return true;
        
        if (user.role === 'student' && user.batch && user.section && user.department) {
             if (notif.targetBatch && notif.targetBatch === user.batch) return true;
             if (notif.targetSection && notif.targetSection === user.section) return true;
             if (notif.targetDepartment && notif.targetDepartment === user.department) return true;
        }

        return false;
    }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const markNotificationAsRead = (notificationId: string) => {
    let notifications = getAllNotifications();
    const index = notifications.findIndex(n => n.id === notificationId);
    if (index > -1) {
        notifications[index].read = true;
        setItem(NOTIFICATIONS_KEY, notifications);
    }
};


// === Student and Staff Onboarding Data Functions ===

export const getAllStudents = (): Student[] => {
    return getItem<Student[]>(STUDENTS_KEY, []);
};

export const getStudentByEmail = (email: string): Student | null => {
    const students = getAllStudents();
    return students.find(s => s.email.toLowerCase() === email.toLowerCase()) || null;
}

export const saveStudent = (studentToSave: Student) => {
    const students = getAllStudents();
    const existingIndex = students.findIndex(s => s.email === studentToSave.email);
    
    if (existingIndex > -1) {
        const existingStudent = students[existingIndex];
        // Create a new version entry from the *current* state before updating
        const newVersion = {
            timestamp: new Date().toISOString(),
            data: { ...existingStudent.current }
        };
        // Ensure versions array exists and add the new version, keeping only the most recent one
        const updatedVersions = [newVersion];
        
        students[existingIndex] = { ...studentToSave, versions: updatedVersions };
    } else {
        students.push(studentToSave);
    }
    setItem(STUDENTS_KEY, students);
};

export const getAllStaff = (): Staff[] => {
    return getItem<Staff[]>(STAFF_KEY, []);
};

export const getStaffByEmail = (email: string): Staff | null => {
    const staff = getAllStaff();
    return staff.find(s => s.email.toLowerCase() === email.toLowerCase()) || null;
};

export const saveStaff = (staffToSave: Staff) => {
    const staffList = getAllStaff();
    const existingIndex = staffList.findIndex(s => s.email === staffToSave.email);

    if (existingIndex > -1) {
        const existingStaff = staffList[existingIndex];
         // Create a new version entry from the *current* state before updating
        const newVersion = {
            timestamp: new Date().toISOString(),
            data: { ...existingStaff.current }
        };
        // Ensure versions array exists and add the new version, keeping only the most recent one
        const updatedVersions = [newVersion];
        
        staffList[existingIndex] = { ...staffToSave, versions: updatedVersions };
    } else {
        staffList.push(staffToSave);
    }
    setItem(STAFF_KEY, staffList);
};

// === Faculty Mapping Functions ===
export interface FacultyMapping {
    [key: string]: { // key is `dept-section`, e.g., 'cse-A1'
        facultyId: string; // email of faculty
    }
}

export const getFacultyMappings = (): FacultyMapping => {
    return getItem<FacultyMapping>(FACULTY_MAPPING_KEY, {});
};

export const saveFacultyMappings = (mappings: FacultyMapping) => {
    setItem(FACULTY_MAPPING_KEY, mappings);
};

// === Attendance Functions ===

export const getAllAttendanceRecords = (): AttendanceRecord[] => {
    return getItem<AttendanceRecord[]>(ATTENDANCE_RECORDS_KEY, []);
};

export const saveAttendanceRecord = (record: AttendanceRecord) => {
    const records = getAllAttendanceRecords();
    records.push(record);
    setItem(ATTENDANCE_RECORDS_KEY, records);
};

export const getAttendanceRecordsByFaculty = (facultyEmail: string): AttendanceRecord[] => {
    const allRecords = getAllAttendanceRecords();
    return allRecords.filter(record => record.markedBy === facultyEmail);
};

export const getAttendanceRecordsByStudent = (studentEmail: string): AttendanceRecord[] => {
    const allRecords = getAllAttendanceRecords();
    return allRecords.filter(record => record.studentId === studentEmail);
};

export const getAttendanceRecordsByDate = (date: string): AttendanceRecord[] => {
    const allRecords = getAllAttendanceRecords();
    return allRecords.filter(record => record.date === date);
};

export const getAttendanceRecordsBySubject = (subject: string): AttendanceRecord[] => {
    const allRecords = getAllAttendanceRecords();
    return allRecords.filter(record => record.subject === subject);
};

export const getAllAttendanceSessions = (): AttendanceSession[] => {
    return getItem<AttendanceSession[]>(ATTENDANCE_SESSIONS_KEY, []);
};

export const saveAttendanceSession = (session: AttendanceSession) => {
    const sessions = getAllAttendanceSessions();
    const existingIndex = sessions.findIndex(s => s.id === session.id);
    if (existingIndex > -1) {
        sessions[existingIndex] = session;
    } else {
        sessions.push(session);
    }
    setItem(ATTENDANCE_SESSIONS_KEY, sessions);
};

export const getAttendanceSessionsByFaculty = (facultyEmail: string): AttendanceSession[] => {
    const allSessions = getAllAttendanceSessions();
    return allSessions.filter(session => session.facultyId === facultyEmail);
};

export const getActiveAttendanceSession = (facultyEmail: string): AttendanceSession | null => {
    const facultySessions = getAttendanceSessionsByFaculty(facultyEmail);
    return facultySessions.find(session => session.isActive) || null;
};

export const generateQRCode = (sessionId: string): string => {
    // In a real application, this would generate an actual QR code
    // For now, we'll return a simple string that can be used as a QR code
    return `ATTENDANCE_QR_${sessionId}_${Date.now()}`;
};

// === Course Management Functions ===

export const getAllCourses = (): Course[] => {
    return getItem<Course[]>(COURSES_KEY, []);
};

export const saveCourse = (course: Course) => {
    const courses = getAllCourses();
    const existingIndex = courses.findIndex(c => c.id === course.id);
    if (existingIndex > -1) {
        courses[existingIndex] = course;
    } else {
        courses.push(course);
    }
    setItem(COURSES_KEY, courses);
};

export const deleteCourse = (courseId: string) => {
    const courses = getAllCourses();
    const filteredCourses = courses.filter(c => c.id !== courseId);
    setItem(COURSES_KEY, filteredCourses);
};

export const getCourseById = (courseId: string): Course | null => {
    const courses = getAllCourses();
    return courses.find(c => c.id === courseId) || null;
};

export const getCoursesByFaculty = (facultyId: string): Course[] => {
    const courses = getAllCourses();
    return courses.filter(c => c.facultyId === facultyId);
};

export const getCoursesByDepartment = (department: string): Course[] => {
    const courses = getAllCourses();
    return courses.filter(c => c.department.toLowerCase() === department.toLowerCase());
};

export const getCoursesByBatch = (batch: string): Course[] => {
    const courses = getAllCourses();
    return courses.filter(c => c.batch === batch);
};

export const getCoursesByYear = (year: number): Course[] => {
    const courses = getAllCourses();
    return courses.filter(c => c.year === year);
};

export const getCoursesBySection = (section: string): Course[] => {
    const courses = getAllCourses();
    return courses.filter(c => c.section.toLowerCase() === section.toLowerCase());
};

export const getAvailableCoursesForStudent = (student: Student): Course[] => {
    if (!student.current) return [];
    
    const courses = getAllCourses();
    return courses.filter(c => 
        c.isActive &&
        c.department.toLowerCase() === student.current.department.toLowerCase() &&
        c.batch === student.current.batch &&
        c.section.toLowerCase() === student.current.section.toLowerCase() &&
        c.currentEnrollment < c.maxStudents
    );
};

// === Course Registration Functions ===

export const getAllCourseRegistrations = (): CourseRegistration[] => {
    return getItem<CourseRegistration[]>(COURSE_REGISTRATIONS_KEY, []);
};

export const saveCourseRegistration = (registration: CourseRegistration) => {
    const registrations = getAllCourseRegistrations();
    const existingIndex = registrations.findIndex(r => r.id === registration.id);
    if (existingIndex > -1) {
        registrations[existingIndex] = registration;
    } else {
        registrations.push(registration);
    }
    setItem(COURSE_REGISTRATIONS_KEY, registrations);
    
    // Update course enrollment count
    const course = getCourseById(registration.courseId);
    if (course) {
        const activeRegistrations = getAllCourseRegistrations().filter(r => 
            r.courseId === registration.courseId && r.status === 'registered'
        );
        course.currentEnrollment = activeRegistrations.length;
        saveCourse(course);
    }
};

export const getRegistrationsByStudent = (studentId: string): CourseRegistration[] => {
    const registrations = getAllCourseRegistrations();
    return registrations.filter(r => r.studentId === studentId);
};

export const getRegistrationsByCourse = (courseId: string): CourseRegistration[] => {
    const registrations = getAllCourseRegistrations();
    return registrations.filter(r => r.courseId === courseId);
};

export const getRegistrationsByFaculty = (facultyId: string): CourseRegistration[] => {
    const registrations = getAllCourseRegistrations();
    return registrations.filter(r => r.facultyId === facultyId);
};

export const registerStudentForCourse = (student: Student, course: Course): CourseRegistration => {
    if (!student.current) throw new Error('Student profile not found');
    
    const registration: CourseRegistration = {
        id: `REG_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        studentId: student.email,
        studentName: student.current.username,
        studentRegNo: student.current.regNo,
        courseId: course.id,
        courseCode: course.courseCode,
        courseName: course.courseName,
        facultyId: course.facultyId,
        facultyName: course.facultyName,
        classroom: course.classroom,
        department: course.department,
        batch: course.batch,
        year: course.year,
        section: course.section,
        regulation: 'R20', // Default regulation
        registeredAt: new Date().toISOString(),
        status: 'registered'
    };
    
    saveCourseRegistration(registration);
    return registration;
};

export const dropCourse = (registrationId: string) => {
    const registrations = getAllCourseRegistrations();
    const registration = registrations.find(r => r.id === registrationId);
    if (registration) {
        registration.status = 'dropped';
        saveCourseRegistration(registration);
    }
};

export const generateRegistrationReport = (filters?: {
    department?: string;
    batch?: string;
    year?: number;
    section?: string;
    facultyId?: string;
}): CourseRegistration[] => {
    let registrations = getAllCourseRegistrations();
    
    if (filters) {
        if (filters.department) {
            registrations = registrations.filter(r => 
                r.department.toLowerCase() === filters.department!.toLowerCase()
            );
        }
        if (filters.batch) {
            registrations = registrations.filter(r => r.batch === filters.batch);
        }
        if (filters.year) {
            registrations = registrations.filter(r => r.year === filters.year);
        }
        if (filters.section) {
            registrations = registrations.filter(r => 
                r.section.toLowerCase() === filters.section!.toLowerCase()
            );
        }
        if (filters.facultyId) {
            registrations = registrations.filter(r => r.facultyId === filters.facultyId);
        }
    }
    
    return registrations.filter(r => r.status === 'registered');
};

// === Student Attendance Summary Functions ===

export const getAttendanceSummaryForStudent = (studentId: string): AttendanceSummary[] => {
    const summaries = getItem<AttendanceSummary[]>(ATTENDANCE_SUMMARIES_KEY, []);
    return summaries.filter(s => s.courseId); // This will be populated by course registrations
};

export const calculateAttendanceSummary = (studentId: string, courseId: string): AttendanceSummary => {
    const attendanceRecords = getAllAttendanceRecords().filter(record => 
        record.studentId === studentId && record.courseId === courseId
    );
    
    const course = getCourseById(courseId);
    if (!course) {
        throw new Error('Course not found');
    }

    const classesConducted = attendanceRecords.length;
    const classesAttended = attendanceRecords.filter(record => 
        record.status === 'Present' || record.status === 'Late'
    ).length;

    const leaveTypes = {
        'On Duty': attendanceRecords.filter(record => record.leaveType === 'On Duty').length,
        'Medical Leave': attendanceRecords.filter(record => record.leaveType === 'Medical Leave').length,
        'Restricted Holiday': attendanceRecords.filter(record => record.leaveType === 'Restricted Holiday').length,
        'Extra Class': attendanceRecords.filter(record => record.leaveType === 'Extra Class').length,
        'Personal Leave': attendanceRecords.filter(record => record.leaveType === 'Personal Leave').length,
    };

    const attendancePercentage = classesConducted > 0 ? (classesAttended / classesConducted) * 100 : 0;

    return {
        courseId,
        courseCode: course.courseCode,
        courseName: course.courseName,
        classesConducted,
        classesAttended,
        leaveTypes,
        attendancePercentage: Math.round(attendancePercentage * 100) / 100,
        lastUpdated: new Date().toISOString()
    };
};

export const updateAttendanceSummary = (studentId: string, courseId: string) => {
    const summary = calculateAttendanceSummary(studentId, courseId);
    const summaries = getItem<AttendanceSummary[]>(ATTENDANCE_SUMMARIES_KEY, []);
    const existingIndex = summaries.findIndex(s => s.courseId === courseId);
    
    if (existingIndex > -1) {
        summaries[existingIndex] = summary;
    } else {
        summaries.push(summary);
    }
    
    setItem(ATTENDANCE_SUMMARIES_KEY, summaries);
};

// === Exam Services Functions ===

export const getAllExamHallTickets = (): ExamHallTicket[] => {
    return getItem<ExamHallTicket[]>(EXAM_HALL_TICKETS_KEY, []);
};

export const saveExamHallTicket = (ticket: ExamHallTicket) => {
    const tickets = getAllExamHallTickets();
    const existingIndex = tickets.findIndex(t => t.id === ticket.id);
    if (existingIndex > -1) {
        tickets[existingIndex] = ticket;
    } else {
        tickets.push(ticket);
    }
    setItem(EXAM_HALL_TICKETS_KEY, tickets);
};

export const getHallTicketsByStudent = (studentId: string): ExamHallTicket[] => {
    const tickets = getAllExamHallTickets();
    return tickets.filter(t => t.studentId === studentId && t.isActive);
};

export const generateHallTicket = (studentId: string, examDetails: {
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
}): ExamHallTicket => {
    const student = getStudentByEmail(studentId);
    if (!student?.current) {
        throw new Error('Student not found');
    }

    const ticket: ExamHallTicket = {
        id: `TICKET_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        studentId,
        studentName: student.current.username,
        studentRegNo: student.current.regNo,
        ...examDetails,
        generatedAt: new Date().toISOString(),
        isActive: true
    };

    saveExamHallTicket(ticket);
    return ticket;
};

// === Seating Arrangement Functions ===

export const getAllSeatingArrangements = (): SeatingArrangement[] => {
    return getItem<SeatingArrangement[]>(SEATING_ARRANGEMENTS_KEY, []);
};

export const saveSeatingArrangement = (arrangement: SeatingArrangement) => {
    const arrangements = getAllSeatingArrangements();
    const existingIndex = arrangements.findIndex(a => a.id === arrangement.id);
    if (existingIndex > -1) {
        arrangements[existingIndex] = arrangement;
    } else {
        arrangements.push(arrangement);
    }
    setItem(SEATING_ARRANGEMENTS_KEY, arrangements);
};

export const getSeatingArrangementByExam = (examId: string): SeatingArrangement | null => {
    const arrangements = getAllSeatingArrangements();
    return arrangements.find(a => a.examId === examId) || null;
};

// === Exam Timetable Functions ===

export const getAllExamTimetables = (): ExamTimetable[] => {
    return getItem<ExamTimetable[]>(EXAM_TIMETABLES_KEY, []);
};

export const saveExamTimetable = (timetable: ExamTimetable) => {
    const timetables = getAllExamTimetables();
    const existingIndex = timetables.findIndex(t => t.id === timetable.id);
    if (existingIndex > -1) {
        timetables[existingIndex] = timetable;
    } else {
        timetables.push(timetable);
    }
    setItem(EXAM_TIMETABLES_KEY, timetables);
};

export const getActiveExamTimetables = (): ExamTimetable[] => {
    const timetables = getAllExamTimetables();
    return timetables.filter(t => t.isActive);
};

// === Faculty Advisor Functions ===

export const getFacultyAdvisorForStudent = (studentEmail: string): StaffProfile | null => {
    const student = getStudentByEmail(studentEmail);
    if (!student?.current) return null;
    
    const groupKey = `${student.current.department.toUpperCase()}-${student.current.batch}-${student.current.section}`;
    const mappings = getFacultyMappings();
    const mapping = mappings[groupKey];
    
    if (!mapping?.facultyId) return null;
    
    const faculty = getStaffByEmail(mapping.facultyId);
    return faculty?.current || null;
};

export const getStudentsForFacultyAdvisor = (facultyEmail: string): Student[] => {
    const mappings = getFacultyMappings();
    const facultyGroups = Object.entries(mappings)
        .filter(([_, mapping]) => mapping.facultyId === facultyEmail)
        .map(([groupKey, _]) => groupKey);
    
    const allStudents = getAllStudents();
    return allStudents.filter(student => {
        if (!student.current) return false;
        const groupKey = `${student.current.department.toUpperCase()}-${student.current.batch}-${student.current.section}`;
        return facultyGroups.includes(groupKey);
    });
};

// === Virtual ID Card Functions ===

export const getAllVirtualIDCards = (): VirtualIDCard[] => {
    return getItem<VirtualIDCard[]>(VIRTUAL_ID_CARDS_KEY, []);
};

export const saveVirtualIDCard = (idCard: VirtualIDCard) => {
    const idCards = getAllVirtualIDCards();
    const existingIndex = idCards.findIndex(c => c.id === idCard.id);
    if (existingIndex > -1) {
        idCards[existingIndex] = idCard;
    } else {
        idCards.push(idCard);
    }
    setItem(VIRTUAL_ID_CARDS_KEY, idCards);
};

export const getVirtualIDCardByStudent = (studentId: string): VirtualIDCard | null => {
    const idCards = getAllVirtualIDCards();
    return idCards.find(c => c.studentId === studentId && c.isActive) || null;
};

export const generateVirtualIDCard = (studentId: string, customHTML?: string): VirtualIDCard => {
    const student = getStudentByEmail(studentId);
    if (!student?.current) {
        throw new Error('Student not found');
    }

    const idCard: VirtualIDCard = {
        id: `IDCARD_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        studentId,
        studentName: student.current.username,
        studentRegNo: student.current.regNo,
        department: student.current.department,
        batch: student.current.batch,
        year: parseInt(student.current.batch) - 2020, // Calculate year from batch
        section: student.current.section,
        photoUrl: student.current.photoUrl,
        phoneNumber: student.current.phone,
        email: student.email,
        address: student.current.address,
        validFrom: new Date().toISOString(),
        validTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year from now
        isActive: true,
        customHTML,
        generatedAt: new Date().toISOString()
    };

    saveVirtualIDCard(idCard);
    return idCard;
};

// === Enhanced Course Registration with Regulation ===

export const registerStudentForCourseWithRegulation = (student: Student, course: Course, regulation: string): CourseRegistration => {
    if (!student.current) throw new Error('Student profile not found');
    
    const registration: CourseRegistration = {
        id: `REG_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        studentId: student.email,
        studentName: student.current.username,
        studentRegNo: student.current.regNo,
        courseId: course.id,
        courseCode: course.courseCode,
        courseName: course.courseName,
        facultyId: course.facultyId,
        facultyName: course.facultyName,
        classroom: course.classroom,
        department: course.department,
        batch: course.batch,
        year: course.year,
        section: course.section,
        regulation,
        registeredAt: new Date().toISOString(),
        status: 'registered'
    };
    
    saveCourseRegistration(registration);
    return registration;
};

// === Branding Settings Functions ===

export const getBrandingSettings = (): BrandingSettings | null => {
    try {
        const data = localStorage.getItem(BRANDING_SETTINGS_KEY);
        return data ? JSON.parse(decrypt(data)) : null;
    } catch (error) {
        console.error('Error loading branding settings:', error);
        return null;
    }
};

export const saveBrandingSettings = (settings: BrandingSettings): void => {
    try {
        const encryptedData = encrypt(JSON.stringify(settings));
        localStorage.setItem(BRANDING_SETTINGS_KEY, encryptedData);
    } catch (error) {
        console.error('Error saving branding settings:', error);
    }
};

// === Supabase Integration Functions ===

// Always use localStorage - no Supabase integration
export const isSupabaseConfigured = (): boolean => {
    return false; // Always use localStorage
};

// Get the appropriate storage functions based on configuration
export const getStorageFunctions = async () => {
    const isConfigured = isSupabaseConfigured();
    console.log('getStorageFunctions: isSupabaseConfigured =', isConfigured);
    
    if (isConfigured) {
        console.log('Loading Supabase functions...');
        // Import Supabase functions dynamically to avoid build errors
        const supabaseFunctions = await import('./supabase-storage');
        console.log('Supabase functions loaded:', Object.keys(supabaseFunctions));
        return supabaseFunctions;
    } else {
        console.log('Loading localStorage functions...');
        // Return current localStorage functions
        const localFunctions = {
            createUser: saveUser,
            getUserByEmail,
            getAllUsers,
            createStudent: saveStudent,
            getStudentByEmail,
            getAllStudents,
            createStaff: saveStaff,
            getStaffByEmail,
            getAllStaff,
            getFacultyMappings,
            saveFacultyMapping: saveFacultyMappings,
            removeFacultyMapping: (groupKey: string) => {
                const mappings = getFacultyMappings();
                delete mappings[groupKey];
                saveFacultyMappings(mappings);
            },
            createCourse: saveCourse,
            getAllCourses,
            getCoursesByFaculty,
            createCourseRegistration: saveCourseRegistration,
            getRegistrationsByStudent,
            getRegistrationsByFaculty,
            createAttendanceRecord: saveAttendanceRecord,
            getAttendanceRecordsByFaculty,
            getFacultyAdvisorForStudent,
            getStudentsForFacultyAdvisor,
            createVirtualIDCard: saveVirtualIDCard,
            getVirtualIDCardByStudent,
            createExamHallTicket: saveExamHallTicket,
            getAllExamHallTickets,
            createNotification: saveNotification,
            getAllNotifications,
            getAvailableCoursesForStudent,
            registerStudentForCourseWithRegulation
        };
        console.log('LocalStorage functions loaded:', Object.keys(localFunctions));
        return localFunctions;
    }
};
    