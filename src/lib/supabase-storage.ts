import { supabase, TABLES, handleSupabaseError, getCurrentTimestamp } from './supabase';
import type { 
  User, 
  Student, 
  Staff, 
  FacultyMapping, 
  AttendanceRecord, 
  AttendanceSession, 
  AttendanceSummary,
  Course,
  CourseRegistration,
  ExamHallTicket,
  SeatingArrangement,
  ExamTimetable,
  VirtualIDCard,
  UserRequest,
  GrievanceSubmission,
  Notification,
  Feedback,
  Incident,
  Survey,
  Announcement
} from './data';

// ===== USER MANAGEMENT =====

export const createUser = async (userData: any): Promise<any> => {
  try {
    // Convert the form data to Supabase format (users table only has basic fields)
    const supabaseUserData = {
      email: userData.email,
      password_hash: userData.password || userData.passwordHash || 'default_password',
      role: userData.role,
      allowed_roles: userData.allowedRoles || [userData.role],
      is_active: userData.isActive !== undefined ? userData.isActive : true
    };

    const { data, error } = await supabase
      .from(TABLES.USERS)
      .insert([supabaseUserData])
      .select()
      .single();

    if (error) throw error;

    // Convert back to the expected format
    return {
      id: data.id,
      name: userData.name, // Keep original name from input
      userId: userData.userId || userData.email,
      email: data.email,
      role: data.role,
      password: userData.password,
      batch: userData.batch, // Keep original batch from input
      section: userData.section, // Keep original section from input
      department: userData.department, // Keep original department from input
      defaultRole: userData.defaultRole || userData.role,
      allowedRoles: data.allowed_roles,
      onHold: userData.onHold || false,
      holdReason: userData.holdReason || '',
      passwordHash: data.password_hash,
      isActive: data.is_active,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    };
  } catch (error) {
    handleSupabaseError(error, 'create user');
    throw error;
  }
};

export const getUserByEmail = async (email: string): Promise<any | null> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.USERS)
      .select('*')
      .eq('email', email)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    if (!data) return null;

    return {
      id: data.id,
      name: data.name,
      userId: data.user_id,
      email: data.email,
      role: data.role,
      password: undefined, // Don't return password
      batch: data.batch,
      section: data.section,
      department: data.department,
      defaultRole: data.default_role,
      allowedRoles: data.allowed_roles,
      onHold: data.on_hold,
      holdReason: data.hold_reason,
      passwordHash: data.password_hash,
      isActive: data.is_active,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    };
  } catch (error) {
    handleSupabaseError(error, 'get user by email');
    throw error;
  }
};

export const getAllUsers = async (): Promise<any[]> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.USERS)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map(user => ({
      id: user.id,
      name: user.name,
      userId: user.user_id,
      email: user.email,
      role: user.role,
      password: undefined, // Don't return password
      batch: user.batch,
      section: user.section,
      department: user.department,
      defaultRole: user.default_role,
      allowedRoles: user.allowed_roles,
      onHold: user.on_hold,
      holdReason: user.hold_reason,
      passwordHash: user.password_hash,
      isActive: user.is_active,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    }));
  } catch (error) {
    handleSupabaseError(error, 'get all users');
    throw error;
  }
};

// ===== STUDENT MANAGEMENT =====

export const createStudent = async (studentData: Omit<Student, 'id'>): Promise<Student> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.STUDENTS)
      .insert([{
        user_id: studentData.userId,
        username: studentData.current?.username,
        reg_no: studentData.current?.regNo,
        department: studentData.current?.department,
        year: studentData.current?.year,
        section: studentData.current?.section,
        batch: studentData.current?.batch,
        phone: studentData.current?.phone,
        address: studentData.current?.address,
        emergency_contact: studentData.current?.emergencyContact,
        blood_group: studentData.current?.bloodGroup,
        created_at: getCurrentTimestamp(),
        updated_at: getCurrentTimestamp()
      }])
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      email: studentData.email,
      userId: data.user_id,
      current: {
        username: data.username,
        regNo: data.reg_no,
        department: data.department,
        year: data.year,
        section: data.section,
        batch: data.batch,
        phone: data.phone,
        address: data.address,
        emergencyContact: data.emergency_contact,
        bloodGroup: data.blood_group
      }
    };
  } catch (error) {
    handleSupabaseError(error, 'create student');
    throw error;
  }
};

export const getStudentByEmail = async (email: string): Promise<Student | null> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.STUDENTS)
      .select(`
        *,
        users!inner(email)
      `)
      .eq('users.email', email)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    if (!data) return null;

    return {
      id: data.id,
      email: data.users.email,
      userId: data.user_id,
      current: {
        username: data.username,
        regNo: data.reg_no,
        department: data.department,
        year: data.year,
        section: data.section,
        batch: data.batch,
        phone: data.phone,
        address: data.address,
        emergencyContact: data.emergency_contact,
        bloodGroup: data.blood_group
      }
    };
  } catch (error) {
    handleSupabaseError(error, 'get student by email');
    throw error;
  }
};

export const getAllStudents = async (): Promise<Student[]> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.STUDENTS)
      .select(`
        *,
        users!inner(email)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map(student => ({
      id: student.id,
      email: student.users.email,
      userId: student.user_id,
      current: {
        username: student.username,
        regNo: student.reg_no,
        department: student.department,
        year: student.year,
        section: student.section,
        batch: student.batch,
        phone: student.phone,
        address: student.address,
        emergencyContact: student.emergency_contact,
        bloodGroup: student.blood_group
      }
    }));
  } catch (error) {
    handleSupabaseError(error, 'get all students');
    throw error;
  }
};

// ===== STAFF MANAGEMENT =====

export const createStaff = async (staffData: Omit<Staff, 'id'>): Promise<Staff> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.STAFF)
      .insert([{
        user_id: staffData.userId,
        name: staffData.current?.name,
        emp_code: staffData.current?.empCode,
        designation: staffData.current?.designation,
        department: staffData.current?.department,
        phone: staffData.current?.phone,
        office: staffData.current?.office,
        created_at: getCurrentTimestamp(),
        updated_at: getCurrentTimestamp()
      }])
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      email: staffData.email,
      userId: data.user_id,
      current: {
        name: data.name,
        empCode: data.emp_code,
        designation: data.designation,
        department: data.department,
        phone: data.phone,
        office: data.office
      }
    };
  } catch (error) {
    handleSupabaseError(error, 'create staff');
    throw error;
  }
};

export const getStaffByEmail = async (email: string): Promise<Staff | null> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.STAFF)
      .select(`
        *,
        users!inner(email)
      `)
      .eq('users.email', email)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    if (!data) return null;

    return {
      id: data.id,
      email: data.users.email,
      userId: data.user_id,
      current: {
        name: data.name,
        empCode: data.emp_code,
        designation: data.designation,
        department: data.department,
        phone: data.phone,
        office: data.office
      }
    };
  } catch (error) {
    handleSupabaseError(error, 'get staff by email');
    throw error;
  }
};

export const getAllStaff = async (): Promise<Staff[]> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.STAFF)
      .select(`
        *,
        users!inner(email)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map(staff => ({
      id: staff.id,
      email: staff.users.email,
      userId: staff.user_id,
      current: {
        name: staff.name,
        empCode: staff.emp_code,
        designation: staff.designation,
        department: staff.department,
        phone: staff.phone,
        office: staff.office
      }
    }));
  } catch (error) {
    handleSupabaseError(error, 'get all staff');
    throw error;
  }
};

// ===== FACULTY MAPPINGS =====

export const getFacultyMappings = async (): Promise<Record<string, { facultyId: string }>> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.FACULTY_MAPPINGS)
      .select('*');

    if (error) throw error;

    const mappings: Record<string, { facultyId: string }> = {};
    data.forEach(mapping => {
      mappings[mapping.group_key] = { facultyId: mapping.faculty_id };
    });

    return mappings;
  } catch (error) {
    handleSupabaseError(error, 'get faculty mappings');
    throw error;
  }
};

export const saveFacultyMapping = async (groupKey: string, facultyId: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from(TABLES.FACULTY_MAPPINGS)
      .upsert([{
        group_key: groupKey,
        faculty_id: facultyId,
        updated_at: getCurrentTimestamp()
      }]);

    if (error) throw error;
  } catch (error) {
    handleSupabaseError(error, 'save faculty mapping');
    throw error;
  }
};

export const removeFacultyMapping = async (groupKey: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from(TABLES.FACULTY_MAPPINGS)
      .delete()
      .eq('group_key', groupKey);

    if (error) throw error;
  } catch (error) {
    handleSupabaseError(error, 'remove faculty mapping');
    throw error;
  }
};

// ===== COURSE MANAGEMENT =====

export const createCourse = async (courseData: Omit<Course, 'id'>): Promise<Course> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.COURSES)
      .insert([{
        course_code: courseData.courseCode,
        course_name: courseData.courseName,
        credits: courseData.credits,
        faculty_id: courseData.facultyId,
        faculty_name: courseData.facultyName,
        department: courseData.department,
        batch: courseData.batch,
        year: courseData.year,
        section: courseData.section,
        classroom: courseData.classroom,
        schedule: courseData.schedule,
        max_students: courseData.maxStudents,
        current_enrollment: courseData.currentEnrollment,
        is_active: courseData.isActive,
        created_at: getCurrentTimestamp(),
        updated_at: getCurrentTimestamp()
      }])
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      courseCode: data.course_code,
      courseName: data.course_name,
      credits: data.credits,
      facultyId: data.faculty_id,
      facultyName: data.faculty_name,
      department: data.department,
      batch: data.batch,
      year: data.year,
      section: data.section,
      classroom: data.classroom,
      schedule: data.schedule,
      maxStudents: data.max_students,
      currentEnrollment: data.current_enrollment,
      isActive: data.is_active,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    };
  } catch (error) {
    handleSupabaseError(error, 'create course');
    throw error;
  }
};

export const getAllCourses = async (): Promise<Course[]> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.COURSES)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map(course => ({
      id: course.id,
      courseCode: course.course_code,
      courseName: course.course_name,
      credits: course.credits,
      facultyId: course.faculty_id,
      facultyName: course.faculty_name,
      department: course.department,
      batch: course.batch,
      year: course.year,
      section: course.section,
      classroom: course.classroom,
      schedule: course.schedule,
      maxStudents: course.max_students,
      currentEnrollment: course.current_enrollment,
      isActive: course.is_active,
      createdAt: course.created_at,
      updatedAt: course.updated_at
    }));
  } catch (error) {
    handleSupabaseError(error, 'get all courses');
    throw error;
  }
};

export const getCoursesByFaculty = async (facultyId: string): Promise<Course[]> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.COURSES)
      .select('*')
      .eq('faculty_id', facultyId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map(course => ({
      id: course.id,
      courseCode: course.course_code,
      courseName: course.course_name,
      credits: course.credits,
      facultyId: course.faculty_id,
      facultyName: course.faculty_name,
      department: course.department,
      batch: course.batch,
      year: course.year,
      section: course.section,
      classroom: course.classroom,
      schedule: course.schedule,
      maxStudents: course.max_students,
      currentEnrollment: course.current_enrollment,
      isActive: course.is_active,
      createdAt: course.created_at,
      updatedAt: course.updated_at
    }));
  } catch (error) {
    handleSupabaseError(error, 'get courses by faculty');
    throw error;
  }
};

// ===== COURSE REGISTRATIONS =====

export const createCourseRegistration = async (registrationData: Omit<CourseRegistration, 'id'>): Promise<CourseRegistration> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.COURSE_REGISTRATIONS)
      .insert([{
        student_id: registrationData.studentId,
        student_name: registrationData.studentName,
        student_reg_no: registrationData.studentRegNo,
        course_id: registrationData.courseId,
        course_code: registrationData.courseCode,
        course_name: registrationData.courseName,
        faculty_id: registrationData.facultyId,
        faculty_name: registrationData.facultyName,
        classroom: registrationData.classroom,
        department: registrationData.department,
        batch: registrationData.batch,
        year: registrationData.year,
        section: registrationData.section,
        regulation: registrationData.regulation,
        registered_at: registrationData.registeredAt,
        status: registrationData.status,
        grade: registrationData.grade,
        remarks: registrationData.remarks
      }])
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      studentId: data.student_id,
      studentName: data.student_name,
      studentRegNo: data.student_reg_no,
      courseId: data.course_id,
      courseCode: data.course_code,
      courseName: data.course_name,
      facultyId: data.faculty_id,
      facultyName: data.faculty_name,
      classroom: data.classroom,
      department: data.department,
      batch: data.batch,
      year: data.year,
      section: data.section,
      regulation: data.regulation,
      registeredAt: data.registered_at,
      status: data.status,
      grade: data.grade,
      remarks: data.remarks
    };
  } catch (error) {
    handleSupabaseError(error, 'create course registration');
    throw error;
  }
};

export const getRegistrationsByStudent = async (studentId: string): Promise<CourseRegistration[]> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.COURSE_REGISTRATIONS)
      .select('*')
      .eq('student_id', studentId)
      .order('registered_at', { ascending: false });

    if (error) throw error;

    return data.map(reg => ({
      id: reg.id,
      studentId: reg.student_id,
      studentName: reg.student_name,
      studentRegNo: reg.student_reg_no,
      courseId: reg.course_id,
      courseCode: reg.course_code,
      courseName: reg.course_name,
      facultyId: reg.faculty_id,
      facultyName: reg.faculty_name,
      classroom: reg.classroom,
      department: reg.department,
      batch: reg.batch,
      year: reg.year,
      section: reg.section,
      regulation: reg.regulation,
      registeredAt: reg.registered_at,
      status: reg.status,
      grade: reg.grade,
      remarks: reg.remarks
    }));
  } catch (error) {
    handleSupabaseError(error, 'get registrations by student');
    throw error;
  }
};

export const getRegistrationsByFaculty = async (facultyId: string): Promise<CourseRegistration[]> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.COURSE_REGISTRATIONS)
      .select('*')
      .eq('faculty_id', facultyId)
      .order('registered_at', { ascending: false });

    if (error) throw error;

    return data.map(reg => ({
      id: reg.id,
      studentId: reg.student_id,
      studentName: reg.student_name,
      studentRegNo: reg.student_reg_no,
      courseId: reg.course_id,
      courseCode: reg.course_code,
      courseName: reg.course_name,
      facultyId: reg.faculty_id,
      facultyName: reg.faculty_name,
      classroom: reg.classroom,
      department: reg.department,
      batch: reg.batch,
      year: reg.year,
      section: reg.section,
      regulation: reg.regulation,
      registeredAt: reg.registered_at,
      status: reg.status,
      grade: reg.grade,
      remarks: reg.remarks
    }));
  } catch (error) {
    handleSupabaseError(error, 'get registrations by faculty');
    throw error;
  }
};

// ===== ATTENDANCE MANAGEMENT =====

export const createAttendanceRecord = async (recordData: Omit<AttendanceRecord, 'id'>): Promise<AttendanceRecord> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.ATTENDANCE_RECORDS)
      .insert([{
        student_id: recordData.studentId,
        student_name: recordData.studentName,
        student_reg_no: recordData.studentRegNo,
        course_id: recordData.courseId,
        course_code: recordData.courseCode,
        course_name: recordData.courseName,
        subject: recordData.subject,
        date: recordData.date,
        status: recordData.status,
        leave_type: recordData.leaveType,
        marked_by: recordData.markedBy,
        marked_at: recordData.markedAt,
        method: recordData.method,
        remarks: recordData.remarks,
        qr_code: recordData.qrCode,
        is_extra_class: recordData.isExtraClass
      }])
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      studentId: data.student_id,
      studentName: data.student_name,
      studentRegNo: data.student_reg_no,
      courseId: data.course_id,
      courseCode: data.course_code,
      courseName: data.course_name,
      subject: data.subject,
      date: data.date,
      status: data.status,
      leaveType: data.leave_type,
      markedBy: data.marked_by,
      markedAt: data.marked_at,
      method: data.method,
      remarks: data.remarks,
      qrCode: data.qr_code,
      isExtraClass: data.is_extra_class
    };
  } catch (error) {
    handleSupabaseError(error, 'create attendance record');
    throw error;
  }
};

export const getAttendanceRecordsByFaculty = async (facultyEmail: string): Promise<AttendanceRecord[]> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.ATTENDANCE_RECORDS)
      .select('*')
      .eq('marked_by', facultyEmail)
      .order('marked_at', { ascending: false });

    if (error) throw error;

    return data.map(record => ({
      id: record.id,
      studentId: record.student_id,
      studentName: record.student_name,
      studentRegNo: record.student_reg_no,
      courseId: record.course_id,
      courseCode: record.course_code,
      courseName: record.course_name,
      subject: record.subject,
      date: record.date,
      status: record.status,
      leaveType: record.leave_type,
      markedBy: record.marked_by,
      markedAt: record.marked_at,
      method: record.method,
      remarks: record.remarks,
      qrCode: record.qr_code,
      isExtraClass: record.is_extra_class
    }));
  } catch (error) {
    handleSupabaseError(error, 'get attendance records by faculty');
    throw error;
  }
};

// ===== FACULTY ADVISOR FUNCTIONS =====

export const getFacultyAdvisorForStudent = async (studentEmail: string): Promise<any | null> => {
  try {
    const student = await getStudentByEmail(studentEmail);
    if (!student?.current) return null;
    
    const groupKey = `${student.current.department.toUpperCase()}-${student.current.batch}-${student.current.section}`;
    const mappings = await getFacultyMappings();
    const mapping = mappings[groupKey];
    
    if (!mapping?.facultyId) return null;
    
    const faculty = await getStaffByEmail(mapping.facultyId);
    return faculty?.current || null;
  } catch (error) {
    handleSupabaseError(error, 'get faculty advisor for student');
    throw error;
  }
};

export const getStudentsForFacultyAdvisor = async (facultyEmail: string): Promise<Student[]> => {
  try {
    const mappings = await getFacultyMappings();
    const facultyGroups = Object.entries(mappings)
      .filter(([_, mapping]) => mapping.facultyId === facultyEmail)
      .map(([groupKey, _]) => groupKey);
    
    const allStudents = await getAllStudents();
    return allStudents.filter(student => {
      if (!student.current) return false;
      const groupKey = `${student.current.department.toUpperCase()}-${student.current.batch}-${student.current.section}`;
      return facultyGroups.includes(groupKey);
    });
  } catch (error) {
    handleSupabaseError(error, 'get students for faculty advisor');
    throw error;
  }
};

// ===== VIRTUAL ID CARD FUNCTIONS =====

export const createVirtualIDCard = async (cardData: Omit<VirtualIDCard, 'id'>): Promise<VirtualIDCard> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.VIRTUAL_ID_CARDS)
      .insert([{
        student_id: cardData.studentId,
        student_name: cardData.studentName,
        student_reg_no: cardData.studentRegNo,
        department: cardData.department,
        year: cardData.year,
        section: cardData.section,
        batch: cardData.batch,
        photo_url: cardData.photo,
        qr_code: cardData.qrCode,
        issue_date: cardData.issueDate,
        expiry_date: cardData.expiryDate,
        status: cardData.status,
        custom_html: cardData.customHTML,
        created_at: getCurrentTimestamp()
      }])
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      studentId: data.student_id,
      studentName: data.student_name,
      studentRegNo: data.student_reg_no,
      department: data.department,
      year: data.year,
      section: data.section,
      batch: data.batch,
      photo: data.photo_url,
      qrCode: data.qr_code,
      issueDate: data.issue_date,
      expiryDate: data.expiry_date,
      status: data.status,
      customHTML: data.custom_html
    };
  } catch (error) {
    handleSupabaseError(error, 'create virtual ID card');
    throw error;
  }
};

export const getVirtualIDCardByStudent = async (studentEmail: string): Promise<VirtualIDCard | null> => {
  try {
    const student = await getStudentByEmail(studentEmail);
    if (!student) return null;

    const { data, error } = await supabase
      .from(TABLES.VIRTUAL_ID_CARDS)
      .select('*')
      .eq('student_id', student.id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    if (!data) return null;

    return {
      id: data.id,
      studentId: data.student_id,
      studentName: data.student_name,
      studentRegNo: data.student_reg_no,
      department: data.department,
      year: data.year,
      section: data.section,
      batch: data.batch,
      photo: data.photo_url,
      qrCode: data.qr_code,
      issueDate: data.issue_date,
      expiryDate: data.expiry_date,
      status: data.status,
      customHTML: data.custom_html
    };
  } catch (error) {
    handleSupabaseError(error, 'get virtual ID card by student');
    throw error;
  }
};

// ===== EXAM SERVICES =====

export const createExamHallTicket = async (ticketData: Omit<ExamHallTicket, 'id'>): Promise<ExamHallTicket> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.EXAM_HALL_TICKETS)
      .insert([{
        student_id: ticketData.studentId,
        student_name: ticketData.studentName,
        student_reg_no: ticketData.studentRegNo,
        exam_name: ticketData.examName,
        exam_date: ticketData.examDate,
        exam_time: ticketData.examTime,
        hall_no: ticketData.hallNo,
        seat_no: ticketData.seatNo,
        course_code: ticketData.courseCode,
        course_name: ticketData.courseName,
        semester: ticketData.semester,
        academic_year: ticketData.academicYear,
        instructions: ticketData.instructions,
        generated_at: getCurrentTimestamp()
      }])
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      studentId: data.student_id,
      studentName: data.student_name,
      studentRegNo: data.student_reg_no,
      examName: data.exam_name,
      examDate: data.exam_date,
      examTime: data.exam_time,
      hallNo: data.hall_no,
      seatNo: data.seat_no,
      courseCode: data.course_code,
      courseName: data.course_name,
      semester: data.semester,
      academicYear: data.academic_year,
      instructions: data.instructions,
      generatedAt: data.generated_at
    };
  } catch (error) {
    handleSupabaseError(error, 'create exam hall ticket');
    throw error;
  }
};

export const getAllExamHallTickets = async (): Promise<ExamHallTicket[]> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.EXAM_HALL_TICKETS)
      .select('*')
      .order('generated_at', { ascending: false });

    if (error) throw error;

    return data.map(ticket => ({
      id: ticket.id,
      studentId: ticket.student_id,
      studentName: ticket.student_name,
      studentRegNo: ticket.student_reg_no,
      examName: ticket.exam_name,
      examDate: ticket.exam_date,
      examTime: ticket.exam_time,
      hallNo: ticket.hall_no,
      seatNo: ticket.seat_no,
      courseCode: ticket.course_code,
      courseName: ticket.course_name,
      semester: ticket.semester,
      academicYear: ticket.academic_year,
      instructions: ticket.instructions,
      generatedAt: ticket.generated_at
    }));
  } catch (error) {
    handleSupabaseError(error, 'get all exam hall tickets');
    throw error;
  }
};

// ===== NOTIFICATION FUNCTIONS =====

export const createNotification = async (notificationData: Omit<Notification, 'id'>): Promise<Notification> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.NOTIFICATIONS)
      .insert([{
        user_id: notificationData.userId,
        title: notificationData.title,
        message: notificationData.message,
        type: notificationData.type,
        is_read: notificationData.isRead,
        created_at: getCurrentTimestamp()
      }])
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      userId: data.user_id,
      title: data.title,
      message: data.message,
      type: data.type,
      isRead: data.is_read,
      createdAt: data.created_at
    };
  } catch (error) {
    handleSupabaseError(error, 'create notification');
    throw error;
  }
};

export const getAllNotifications = async (): Promise<Notification[]> => {
  try {
    const { data, error } = await supabase
      .from(TABLES.NOTIFICATIONS)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map(notification => ({
      id: notification.id,
      userId: notification.user_id,
      title: notification.title,
      message: notification.message,
      type: notification.type,
      isRead: notification.is_read,
      createdAt: notification.created_at
    }));
  } catch (error) {
    handleSupabaseError(error, 'get all notifications');
    throw error;
  }
};

// ===== UTILITY FUNCTIONS =====

export const getAvailableCoursesForStudent = async (student: Student): Promise<Course[]> => {
  try {
    if (!student.current) return [];

    const { data, error } = await supabase
      .from(TABLES.COURSES)
      .select('*')
      .eq('department', student.current.department)
      .eq('batch', student.current.batch)
      .eq('year', student.current.year)
      .eq('section', student.current.section)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map(course => ({
      id: course.id,
      courseCode: course.course_code,
      courseName: course.course_name,
      credits: course.credits,
      facultyId: course.faculty_id,
      facultyName: course.faculty_name,
      department: course.department,
      batch: course.batch,
      year: course.year,
      section: course.section,
      classroom: course.classroom,
      schedule: course.schedule,
      maxStudents: course.max_students,
      currentEnrollment: course.current_enrollment,
      isActive: course.is_active,
      createdAt: course.created_at,
      updatedAt: course.updated_at
    }));
  } catch (error) {
    handleSupabaseError(error, 'get available courses for student');
    throw error;
  }
};

export const registerStudentForCourseWithRegulation = async (student: Student, course: Course, regulation: string): Promise<CourseRegistration> => {
  try {
    if (!student.current) throw new Error('Student profile not found');
    
    const registration: Omit<CourseRegistration, 'id'> = {
      studentId: student.id,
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
      registeredAt: getCurrentTimestamp(),
      status: 'registered'
    };
    
    return await createCourseRegistration(registration);
  } catch (error) {
    handleSupabaseError(error, 'register student for course with regulation');
    throw error;
  }
};
