import { 
  createUser, 
  createStudent, 
  createStaff, 
  createCourse, 
  createCourseRegistration,
  createAttendanceRecord,
  createVirtualIDCard,
  createNotification
} from './supabase-storage';
import { 
  getAllUsers, 
  getAllStudents, 
  getAllStaff, 
  getAllCourses, 
  getAllCourseRegistrations,
  getAllAttendanceRecords,
  getAllVirtualIDCards,
  getAllNotifications
} from './storage';

// Migration function to transfer data from localStorage to Supabase
export const migrateToSupabase = async () => {
  console.log('Starting migration from localStorage to Supabase...');
  
  try {
    // Migrate Users
    console.log('Migrating users...');
    const users = getAllUsers();
    for (const user of users) {
      try {
        await createUser({
          email: user.email,
          passwordHash: user.passwordHash,
          role: user.role,
          allowedRoles: user.allowedRoles,
          isActive: user.isActive,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        });
      } catch (error) {
        console.warn(`Failed to migrate user ${user.email}:`, error);
      }
    }
    console.log(`Migrated ${users.length} users`);

    // Migrate Students
    console.log('Migrating students...');
    const students = getAllStudents();
    for (const student of students) {
      try {
        await createStudent({
          email: student.email,
          userId: student.userId,
          current: student.current
        });
      } catch (error) {
        console.warn(`Failed to migrate student ${student.email}:`, error);
      }
    }
    console.log(`Migrated ${students.length} students`);

    // Migrate Staff
    console.log('Migrating staff...');
    const staff = getAllStaff();
    for (const staffMember of staff) {
      try {
        await createStaff({
          email: staffMember.email,
          userId: staffMember.userId,
          current: staffMember.current
        });
      } catch (error) {
        console.warn(`Failed to migrate staff ${staffMember.email}:`, error);
      }
    }
    console.log(`Migrated ${staff.length} staff members`);

    // Migrate Courses
    console.log('Migrating courses...');
    const courses = getAllCourses();
    for (const course of courses) {
      try {
        await createCourse({
          courseCode: course.courseCode,
          courseName: course.courseName,
          credits: course.credits,
          facultyId: course.facultyId,
          facultyName: course.facultyName,
          department: course.department,
          batch: course.batch,
          year: course.year,
          section: course.section,
          classroom: course.classroom,
          schedule: course.schedule,
          maxStudents: course.maxStudents,
          currentEnrollment: course.currentEnrollment,
          isActive: course.isActive,
          createdAt: course.createdAt,
          updatedAt: course.updatedAt
        });
      } catch (error) {
        console.warn(`Failed to migrate course ${course.courseCode}:`, error);
      }
    }
    console.log(`Migrated ${courses.length} courses`);

    // Migrate Course Registrations
    console.log('Migrating course registrations...');
    const registrations = getAllCourseRegistrations();
    for (const registration of registrations) {
      try {
        await createCourseRegistration({
          studentId: registration.studentId,
          studentName: registration.studentName,
          studentRegNo: registration.studentRegNo,
          courseId: registration.courseId,
          courseCode: registration.courseCode,
          courseName: registration.courseName,
          facultyId: registration.facultyId,
          facultyName: registration.facultyName,
          classroom: registration.classroom,
          department: registration.department,
          batch: registration.batch,
          year: registration.year,
          section: registration.section,
          regulation: registration.regulation,
          registeredAt: registration.registeredAt,
          status: registration.status,
          grade: registration.grade,
          remarks: registration.remarks
        });
      } catch (error) {
        console.warn(`Failed to migrate course registration ${registration.id}:`, error);
      }
    }
    console.log(`Migrated ${registrations.length} course registrations`);

    // Migrate Attendance Records
    console.log('Migrating attendance records...');
    const attendanceRecords = getAllAttendanceRecords();
    for (const record of attendanceRecords) {
      try {
        await createAttendanceRecord({
          studentId: record.studentId,
          studentName: record.studentName,
          studentRegNo: record.studentRegNo,
          courseId: record.courseId,
          courseCode: record.courseCode,
          courseName: record.courseName,
          subject: record.subject,
          date: record.date,
          status: record.status,
          leaveType: record.leaveType,
          markedBy: record.markedBy,
          markedAt: record.markedAt,
          method: record.method,
          remarks: record.remarks,
          qrCode: record.qrCode,
          isExtraClass: record.isExtraClass
        });
      } catch (error) {
        console.warn(`Failed to migrate attendance record ${record.id}:`, error);
      }
    }
    console.log(`Migrated ${attendanceRecords.length} attendance records`);

    // Migrate Virtual ID Cards
    console.log('Migrating virtual ID cards...');
    const idCards = getAllVirtualIDCards();
    for (const card of idCards) {
      try {
        await createVirtualIDCard({
          studentId: card.studentId,
          studentName: card.studentName,
          studentRegNo: card.studentRegNo,
          department: card.department,
          year: card.year,
          section: card.section,
          batch: card.batch,
          photo: card.photo,
          qrCode: card.qrCode,
          issueDate: card.issueDate,
          expiryDate: card.expiryDate,
          status: card.status,
          customHTML: card.customHTML
        });
      } catch (error) {
        console.warn(`Failed to migrate virtual ID card ${card.id}:`, error);
      }
    }
    console.log(`Migrated ${idCards.length} virtual ID cards`);

    // Migrate Notifications
    console.log('Migrating notifications...');
    const notifications = getAllNotifications();
    for (const notification of notifications) {
      try {
        await createNotification({
          userId: notification.userId,
          title: notification.title,
          message: notification.message,
          type: notification.type,
          isRead: notification.isRead,
          createdAt: notification.createdAt
        });
      } catch (error) {
        console.warn(`Failed to migrate notification ${notification.id}:`, error);
      }
    }
    console.log(`Migrated ${notifications.length} notifications`);

    console.log('Migration completed successfully!');
    
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
};

// Function to check if Supabase is configured
export const isSupabaseConfigured = (): boolean => {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
};

// Function to initialize default data in Supabase
export const initializeSupabaseData = async () => {
  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured. Please set environment variables.');
    return;
  }

  try {
    console.log('Initializing default data in Supabase...');
    
    // Create default admin user
    const adminUser = await createUser({
      email: 'admin@rsj.edu',
      passwordHash: 'admin123', // In production, use proper password hashing
      role: 'admin',
      allowedRoles: ['admin', 'developer'],
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    // Create default student
    const studentUser = await createUser({
      email: 'student@rsj.edu',
      passwordHash: 'student123',
      role: 'student',
      allowedRoles: ['student'],
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    // Create default faculty
    const facultyUser = await createUser({
      email: 'faculty@rsj.edu',
      passwordHash: 'faculty123',
      role: 'faculty',
      allowedRoles: ['faculty'],
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    console.log('Default data initialized successfully!');
    
  } catch (error) {
    console.error('Failed to initialize default data:', error);
    throw error;
  }
};
