const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5555;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from React build (when frontend is built)
app.use(express.static(path.join(__dirname, '../frontend/build')));

// Helper function to read students data
const readStudentsData = () => {
  try {
    const data = fs.readFileSync(path.join(__dirname, 'data', 'students.json'), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

// Helper function to write students data
const writeStudentsData = (data) => {
  try {
    fs.writeFileSync(path.join(__dirname, 'data', 'students.json'), JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing students data:', error);
    return false;
  }
};

// Helper function to generate user ID
const generateUserId = () => {
  const students = readStudentsData();
  const maxId = students.length > 0 ? Math.max(...students.map(s => parseInt(s.userId) || 0)) : 0;
  return (maxId + 1).toString().padStart(4, '0');
};

// Helper function to read teachers data
const readTeachersData = () => {
  try {
    const data = fs.readFileSync(path.join(__dirname, 'data', 'teachers.json'), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

// Helper function to write teachers data
const writeTeachersData = (data) => {
  try {
    fs.writeFileSync(path.join(__dirname, 'data', 'teachers.json'), JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing teachers data:', error);
    return false;
  }
};

// Helper function to generate teacher ID
const generateTeacherId = () => {
  const teachers = readTeachersData();
  const maxId = teachers.length > 0 ? Math.max(...teachers.map(t => parseInt(t.teacherId.replace('teacher_', '')) || 0)) : 0;
  return `teacher_${(maxId + 1).toString().padStart(4, '0')}`;
};

// Helper function to read courses data
const readCoursesData = () => {
  try {
    const data = fs.readFileSync(path.join(__dirname, 'data', 'courses.json'), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

// Helper function to write courses data
const writeCoursesData = (data) => {
  try {
    fs.writeFileSync(path.join(__dirname, 'data', 'courses.json'), JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing courses data:', error);
    return false;
  }
};

// Helper function to generate course ID
const generateCourseId = () => {
  const courses = readCoursesData();
  const maxId = courses.length > 0 ? Math.max(...courses.map(c => parseInt(c.courseId.replace('course_', '')) || 0)) : 0;
  return `course_${(maxId + 1).toString().padStart(4, '0')}`;
};

// API routes (must come before catch-all route)
// Basic route
app.get('/api', (req, res) => {
  res.json({
    message: 'Student Management System API',
    version: '1.0.0',
    status: 'running'
  });
});

// API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Students API endpoints
app.get('/api/students', (req, res) => {
  const { page = 1, limit = 15 } = req.query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  
  const students = readStudentsData();
  const totalStudents = students.length;
  const totalPages = Math.ceil(totalStudents / limitNum);
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  
  const paginatedStudents = students.slice(startIndex, endIndex);
  
  res.json({
    message: 'Get all students',
    students: paginatedStudents,
    pagination: {
      currentPage: pageNum,
      totalPages: totalPages,
      totalStudents: totalStudents,
      limit: limitNum,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1
    }
  });
});

app.get('/api/students/:id', (req, res) => {
  const { id } = req.params;
  const students = readStudentsData();
  const student = students.find(s => s.userId === id);
  
  if (student) {
    res.json({
      message: `Get student with ID: ${id}`,
      student: student
    });
  } else {
    res.status(404).json({
      message: `Student with ID: ${id} not found`
    });
  }
});

app.post('/api/students', (req, res) => {
  const { studentName, school, grade, dob, parentsName, contactNumber, whatsappNumber, courses } = req.body;
  
  // Validate required fields
  if (!studentName || !school || !grade || !dob || !parentsName || !contactNumber) {
    return res.status(400).json({
      message: 'Missing required fields',
      required: ['studentName', 'school', 'grade', 'dob', 'parentsName', 'contactNumber']
    });
  }
  
  const students = readStudentsData();
  const userId = generateUserId();
  
  const newStudent = {
    userId,
    studentName,
    school,
    grade,
    dob,
    parentsName,
    contactNumber,
    whatsappNumber: whatsappNumber || contactNumber,
    courses: courses || [], // Initialize courses as empty array if not provided
    createdAt: new Date().toISOString()
  };
  
  students.push(newStudent);
  
  if (writeStudentsData(students)) {
    res.status(201).json({
      message: 'Student created successfully',
      student: newStudent
    });
  } else {
    res.status(500).json({
      message: 'Error saving student data'
    });
  }
});

app.put('/api/students/:id', (req, res) => {
  const { id } = req.params;
  const students = readStudentsData();
  const studentIndex = students.findIndex(s => s.userId === id);
  
  if (studentIndex === -1) {
    return res.status(404).json({
      message: `Student with ID: ${id} not found`
    });
  }
  
  const updatedStudent = {
    ...students[studentIndex],
    ...req.body,
    userId: id, // Ensure userId doesn't change
    updatedAt: new Date().toISOString()
  };
  
  students[studentIndex] = updatedStudent;
  
  if (writeStudentsData(students)) {
    res.json({
      message: `Student with ID: ${id} updated successfully`,
      student: updatedStudent
    });
  } else {
    res.status(500).json({
      message: 'Error updating student data'
    });
  }
});

app.delete('/api/students/:id', (req, res) => {
  const { id } = req.params;
  const students = readStudentsData();
  const studentIndex = students.findIndex(s => s.userId === id);
  
  if (studentIndex === -1) {
    return res.status(404).json({
      message: `Student with ID: ${id} not found`
    });
  }
  
  students.splice(studentIndex, 1);
  
  if (writeStudentsData(students)) {
    res.json({
      message: `Student with ID: ${id} deleted successfully`
    });
  } else {
    res.status(500).json({
      message: 'Error deleting student data'
    });
  }
});

// Teachers API endpoints
app.get('/api/teachers', (req, res) => {
  const { page = 1, limit = 15 } = req.query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  
  const teachers = readTeachersData();
  const totalTeachers = teachers.length;
  const totalPages = Math.ceil(totalTeachers / limitNum);
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  
  const paginatedTeachers = teachers.slice(startIndex, endIndex);
  
  res.json({
    message: 'Get all teachers',
    teachers: paginatedTeachers,
    pagination: {
      currentPage: pageNum,
      totalPages: totalPages,
      totalTeachers: totalTeachers,
      limit: limitNum,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1
    }
  });
});

app.get('/api/teachers/:id', (req, res) => {
  const { id } = req.params;
  const teachers = readTeachersData();
  const teacher = teachers.find(t => t.teacherId === id);
  
  if (teacher) {
    res.json({
      message: `Get teacher with ID: ${id}`,
      teacher: teacher
    });
  } else {
    res.status(404).json({
      message: `Teacher with ID: ${id} not found`
    });
  }
});

// Get teacher income report
app.get('/api/teachers/:id/income', (req, res) => {
  try {
    const { id } = req.params;
    const teachers = readTeachersData();
    const courses = readCoursesData();
    const students = readStudentsData();
    const payments = readPaymentsData();
    const teacherPaidAmounts = readTeacherPaidAmountsData();

    // Find teacher
    const teacher = teachers.find(t => t.teacherId === id);
    if (!teacher) {
      return res.status(404).json({
        message: `Teacher with ID: ${id} not found`
      });
    }

    // Get current month and year
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    // Find courses conducted by this teacher
    const teacherCourses = courses.filter(course => course.teacherId === id);

    // Calculate income for each course
    const coursesWithIncome = teacherCourses.map(course => {
      // Count enrolled students for this course
      const enrolledStudents = students.filter(student => 
        student.courses && student.courses.includes(course.courseId)
      ).length;

      // Calculate course income based on quota percentage and enrolled students
      // Income = Monthly Fee × Quota (%) × Students Enrolled
      const quotaPercentage = parseInt(course.quota) || 0;
      const monthlyFee = parseFloat(course.monthlyFee) || 0;
      const courseIncome = (quotaPercentage / 100) * monthlyFee * enrolledStudents;

      return {
        courseId: course.courseId,
        courseName: course.courseName,
        subject: course.subject,
        grade: course.grade,
        quotaPercentage: quotaPercentage,
        enrolledStudents: enrolledStudents,
        monthlyFee: monthlyFee,
        courseIncome: Math.round(courseIncome)
      };
    });

    // Calculate total income
    const totalIncome = coursesWithIncome.reduce((sum, course) => sum + course.courseIncome, 0);

    // Get paid amount for this teacher
    const teacherPaidData = teacherPaidAmounts.find(t => t.teacherId === id);
    const paidAmount = teacherPaidData ? teacherPaidData.paidAmount : 0;
    const toBePaid = Math.max(0, totalIncome - paidAmount);

    res.json({
      message: `Income report for teacher ${teacher.teacherName}`,
      teacherId: teacher.teacherId,
      teacherName: teacher.teacherName,
      subject: teacher.subject,
      totalIncome: totalIncome,
      paidAmount: paidAmount,
      toBePaid: toBePaid,
      courses: coursesWithIncome,
      reportPeriod: {
        month: currentMonth,
        year: currentYear
      }
    });
  } catch (error) {
    console.error('Error getting teacher income:', error);
    res.status(500).json({
      message: 'Error getting teacher income'
    });
  }
});

// Update teacher paid amount (increment)
app.post('/api/teachers/:id/paid-amount', (req, res) => {
  try {
    const { id } = req.params;
    const { paidAmount } = req.body;

    // Validate required fields
    if (paidAmount === undefined || paidAmount === null) {
      return res.status(400).json({
        message: 'Paid amount is required'
      });
    }

    // Validate teacher exists
    const teachers = readTeachersData();
    const teacher = teachers.find(t => t.teacherId === id);
    if (!teacher) {
      return res.status(404).json({
        message: `Teacher with ID: ${id} not found`
      });
    }

    const teacherPaidAmounts = readTeacherPaidAmountsData();
    const existingIndex = teacherPaidAmounts.findIndex(t => t.teacherId === id);

    // Get current paid amount or 0 if not found
    const currentPaidAmount = existingIndex >= 0 ? teacherPaidAmounts[existingIndex].paidAmount : 0;
    
    // Increment the paid amount
    const newPaidAmount = currentPaidAmount + parseFloat(paidAmount);

    const paidAmountData = {
      teacherId: id,
      paidAmount: newPaidAmount,
      lastUpdated: new Date().toISOString()
    };

    if (existingIndex >= 0) {
      teacherPaidAmounts[existingIndex] = paidAmountData;
    } else {
      teacherPaidAmounts.push(paidAmountData);
    }

    if (writeTeacherPaidAmountsData(teacherPaidAmounts)) {
      // Calculate to be paid amount
      const courses = readCoursesData();
      const students = readStudentsData();
      
      const teacherCourses = courses.filter(course => course.teacherId === id);
      const totalIncome = teacherCourses.reduce((sum, course) => {
        const enrolledStudents = students.filter(student => 
          student.courses && student.courses.includes(course.courseId)
        ).length;
        const quotaPercentage = parseInt(course.quota) || 0;
        const monthlyFee = parseFloat(course.monthlyFee) || 0;
        const courseIncome = (quotaPercentage / 100) * monthlyFee * enrolledStudents;
        return sum + Math.round(courseIncome);
      }, 0);

      const toBePaid = Math.max(0, totalIncome - newPaidAmount);

      res.json({
        message: 'Paid amount updated successfully',
        teacherId: id,
        previousPaidAmount: currentPaidAmount,
        addedAmount: parseFloat(paidAmount),
        newPaidAmount: newPaidAmount,
        toBePaid: toBePaid,
        totalIncome: totalIncome
      });
    } else {
      res.status(500).json({
        message: 'Error saving paid amount data'
      });
    }
  } catch (error) {
    console.error('Error updating paid amount:', error);
    res.status(500).json({
      message: 'Error updating paid amount'
    });
  }
});

app.post('/api/teachers', (req, res) => {
  const { teacherName, subject } = req.body;
  
  // Validate required fields
  if (!teacherName || !subject) {
    return res.status(400).json({
      message: 'Missing required fields',
      required: ['teacherName', 'subject']
    });
  }
  
  const teachers = readTeachersData();
  const teacherId = generateTeacherId();
  
  const newTeacher = {
    teacherId,
    teacherName,
    subject,
    createdAt: new Date().toISOString()
  };
  
  teachers.push(newTeacher);
  
  if (writeTeachersData(teachers)) {
    res.status(201).json({
      message: 'Teacher created successfully',
      teacher: newTeacher
    });
  } else {
    res.status(500).json({
      message: 'Error saving teacher data'
    });
  }
});

app.put('/api/teachers/:id', (req, res) => {
  const { id } = req.params;
  const teachers = readTeachersData();
  const teacherIndex = teachers.findIndex(t => t.teacherId === id);
  
  if (teacherIndex === -1) {
    return res.status(404).json({
      message: `Teacher with ID: ${id} not found`
    });
  }
  
  const updatedTeacher = {
    ...teachers[teacherIndex],
    ...req.body,
    teacherId: id, // Ensure teacherId doesn't change
    updatedAt: new Date().toISOString()
  };
  
  teachers[teacherIndex] = updatedTeacher;
  
  if (writeTeachersData(teachers)) {
    res.json({
      message: `Teacher with ID: ${id} updated successfully`,
      teacher: updatedTeacher
    });
  } else {
    res.status(500).json({
      message: 'Error updating teacher data'
    });
  }
});

app.delete('/api/teachers/:id', (req, res) => {
  const { id } = req.params;
  const teachers = readTeachersData();
  const teacherIndex = teachers.findIndex(t => t.teacherId === id);
  
  if (teacherIndex === -1) {
    return res.status(404).json({
      message: `Teacher with ID: ${id} not found`
    });
  }
  
  teachers.splice(teacherIndex, 1);
  
  if (writeTeachersData(teachers)) {
    res.json({
      message: `Teacher with ID: ${id} deleted successfully`
    });
  } else {
    res.status(500).json({
      message: 'Error deleting teacher data'
    });
  }
});

// Courses API endpoints
app.get('/api/courses', (req, res) => {
  const { page = 1, limit = 15 } = req.query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  
  const courses = readCoursesData();
  const totalCourses = courses.length;
  const totalPages = Math.ceil(totalCourses / limitNum);
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  
  const paginatedCourses = courses.slice(startIndex, endIndex);
  
  res.json({
    message: 'Get all courses',
    courses: paginatedCourses,
    pagination: {
      currentPage: pageNum,
      totalPages: totalPages,
      totalCourses: totalCourses,
      limit: limitNum,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1
    }
  });
});

app.get('/api/courses/:id', (req, res) => {
  const { id } = req.params;
  const courses = readCoursesData();
  const course = courses.find(c => c.courseId === id);
  
  if (course) {
    res.json({
      message: `Get course with ID: ${id}`,
      course: course
    });
  } else {
    res.status(404).json({
      message: `Course with ID: ${id} not found`
    });
  }
});

app.post('/api/courses', (req, res) => {
  const { courseName, subject, grade, teacherId, monthlyFee, quota } = req.body;
  
  // Validate required fields
  if (!courseName || !subject || !grade || !teacherId || !monthlyFee || !quota) {
    return res.status(400).json({
      message: 'Missing required fields',
      required: ['courseName', 'subject', 'grade', 'teacherId', 'monthlyFee', 'quota']
    });
  }
  
  // Validate teacher exists
  const teachers = readTeachersData();
  const teacher = teachers.find(t => t.teacherId === teacherId);
  if (!teacher) {
    return res.status(400).json({
      message: 'Invalid teacher ID'
    });
  }
  
  const courses = readCoursesData();
  const courseId = generateCourseId();
  
  const newCourse = {
    courseId,
    courseName,
    subject,
    grade,
    teacherId,
    teacherName: teacher.teacherName,
    monthlyFee: parseFloat(monthlyFee),
    quota: parseInt(quota),
    createdAt: new Date().toISOString()
  };
  
  courses.push(newCourse);
  
  if (writeCoursesData(courses)) {
    res.status(201).json({
      message: 'Course created successfully',
      course: newCourse
    });
  } else {
    res.status(500).json({
      message: 'Error saving course data'
    });
  }
});

app.put('/api/courses/:id', (req, res) => {
  const { id } = req.params;
  const courses = readCoursesData();
  const courseIndex = courses.findIndex(c => c.courseId === id);
  
  if (courseIndex === -1) {
    return res.status(404).json({
      message: `Course with ID: ${id} not found`
    });
  }
  
  // If teacherId is being updated, validate it exists and update teacherName
  if (req.body.teacherId) {
    const teachers = readTeachersData();
    const teacher = teachers.find(t => t.teacherId === req.body.teacherId);
    if (!teacher) {
      return res.status(400).json({
        message: 'Invalid teacher ID'
      });
    }
    req.body.teacherName = teacher.teacherName;
  }
  
  const updatedCourse = {
    ...courses[courseIndex],
    ...req.body,
    courseId: id, // Ensure courseId doesn't change
    updatedAt: new Date().toISOString()
  };
  
  courses[courseIndex] = updatedCourse;
  
  if (writeCoursesData(courses)) {
    res.json({
      message: `Course with ID: ${id} updated successfully`,
      course: updatedCourse
    });
  } else {
    res.status(500).json({
      message: 'Error updating course data'
    });
  }
});

app.delete('/api/courses/:id', (req, res) => {
  const { id } = req.params;
  const courses = readCoursesData();
  const courseIndex = courses.findIndex(c => c.courseId === id);
  
  if (courseIndex === -1) {
    return res.status(404).json({
      message: `Course with ID: ${id} not found`
    });
  }
  
  courses.splice(courseIndex, 1);
  
  if (writeCoursesData(courses)) {
    res.json({
      message: `Course with ID: ${id} deleted successfully`
    });
  } else {
    res.status(500).json({
      message: 'Error deleting course data'
    });
  }
});

// Get count of courses with enrolled students (classes)
app.get('/api/classes/count', (req, res) => {
  try {
    const students = readStudentsData();
    const courses = readCoursesData();
    
    // Get all course IDs that have at least one student enrolled
    const enrolledCourseIds = new Set();
    
    students.forEach(student => {
      if (student.courses && student.courses.length > 0) {
        student.courses.forEach(courseId => {
          enrolledCourseIds.add(courseId);
        });
      }
    });
    
    // Filter courses that have enrolled students
    const activeClasses = courses.filter(course => enrolledCourseIds.has(course.courseId));
    
    res.json({
      message: 'Get count of active classes',
      totalClasses: activeClasses.length,
      activeClasses: activeClasses.map(course => ({
        courseId: course.courseId,
        courseName: course.courseName,
        teacherName: course.teacherName,
        enrolledStudents: students.filter(student => 
          student.courses && student.courses.includes(course.courseId)
        ).length
      }))
    });
  } catch (error) {
    console.error('Error getting classes count:', error);
    res.status(500).json({
      message: 'Error getting classes count'
    });
  }
});

// Payment Management Endpoints

// Helper functions for payments data
const readPaymentsData = () => {
  try {
    const data = fs.readFileSync(path.join(__dirname, 'data', 'payments.json'), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading payments data:', error);
    return [];
  }
};

const writePaymentsData = (payments) => {
  try {
    fs.writeFileSync(path.join(__dirname, 'data', 'payments.json'), JSON.stringify(payments, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing payments data:', error);
    return false;
  }
};

// Helper functions for teacher paid amounts
const readTeacherPaidAmountsData = () => {
  try {
    const data = fs.readFileSync(path.join(__dirname, 'data', 'teacher-paid-amounts.json'), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading teacher paid amounts data:', error);
    return [];
  }
};

const writeTeacherPaidAmountsData = (data) => {
  try {
    fs.writeFileSync(path.join(__dirname, 'data', 'teacher-paid-amounts.json'), JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing teacher paid amounts data:', error);
    return false;
  }
};

// Generate payment ID
const generatePaymentId = () => {
  const payments = readPaymentsData();
  const lastPayment = payments[payments.length - 1];
  const lastId = lastPayment ? parseInt(lastPayment.paymentId.replace('payment_', '')) : 0;
  return `payment_${String(lastId + 1).padStart(4, '0')}`;
};

// Get all payments
app.get('/api/payments', (req, res) => {
  try {
    const payments = readPaymentsData();
    res.json({
      message: 'Get all payments',
      payments: payments
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({
      message: 'Error fetching payments data'
    });
  }
});

// Get payments by student ID
app.get('/api/payments/student/:studentId', (req, res) => {
  try {
    const { studentId } = req.params;
    const payments = readPaymentsData();
    const studentPayments = payments.filter(payment => payment.studentId === studentId);
    
    res.json({
      message: `Get payments for student ${studentId}`,
      studentId: studentId,
      payments: studentPayments
    });
  } catch (error) {
    console.error('Error fetching student payments:', error);
    res.status(500).json({
      message: 'Error fetching student payments'
    });
  }
});

// Create new payment
app.post('/api/payments', (req, res) => {
  try {
    const { studentId, courseId, amount, paymentMethod, notes } = req.body;
    
    // Validate required fields
    if (!studentId || !courseId || !amount || !paymentMethod) {
      return res.status(400).json({
        message: 'Missing required fields',
        required: ['studentId', 'courseId', 'amount', 'paymentMethod']
      });
    }
    
    // Validate student exists
    const students = readStudentsData();
    const student = students.find(s => s.userId === studentId);
    if (!student) {
      return res.status(400).json({
        message: 'Student not found'
      });
    }
    
    // Validate course exists
    const courses = readCoursesData();
    const course = courses.find(c => c.courseId === courseId);
    if (!course) {
      return res.status(400).json({
        message: 'Course not found'
      });
    }
    
    // Validate student is enrolled in course
    if (!student.courses || !student.courses.includes(courseId)) {
      return res.status(400).json({
        message: 'Student is not enrolled in this course'
      });
    }
    
    const paymentId = generatePaymentId();
    const newPayment = {
      paymentId,
      studentId,
      studentName: student.studentName,
      courseId,
      courseName: course.courseName,
      subject: course.subject,
      teacherName: course.teacherName,
      amount: parseFloat(amount),
      paymentMethod,
      notes: notes || '',
      createdAt: new Date().toISOString()
    };
    
    const payments = readPaymentsData();
    payments.push(newPayment);
    
    if (writePaymentsData(payments)) {
      res.status(201).json({
        message: 'Payment recorded successfully',
        payment: newPayment
      });
    } else {
      res.status(500).json({
        message: 'Error saving payment data'
      });
    }
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({
      message: 'Error creating payment'
    });
  }
});

// Get payment by ID
app.get('/api/payments/:id', (req, res) => {
  try {
    const { id } = req.params;
    const payments = readPaymentsData();
    const payment = payments.find(p => p.paymentId === id);
    
    if (!payment) {
      return res.status(404).json({
        message: `Payment with ID: ${id} not found`
      });
    }
    
    res.json({
      message: 'Get payment by ID',
      payment: payment
    });
  } catch (error) {
    console.error('Error fetching payment:', error);
    res.status(500).json({
      message: 'Error fetching payment'
    });
  }
});

// Get payment status for student courses (current month)
app.get('/api/payments/status/:studentId', (req, res) => {
  try {
    const { studentId } = req.params;
    const payments = readPaymentsData();
    const students = readStudentsData();
    const courses = readCoursesData();
    
    // Find student
    const student = students.find(s => s.userId === studentId);
    if (!student) {
      return res.status(404).json({
        message: 'Student not found'
      });
    }
    
    // Get current month and year
    const now = new Date();
    const currentMonth = now.getMonth() + 1; // getMonth() returns 0-11
    const currentYear = now.getFullYear();
    
    // Get student's enrolled courses
    const enrolledCourses = courses.filter(course => 
      student.courses && student.courses.includes(course.courseId)
    );
    
    // Check payment status for each course
    const coursePaymentStatus = enrolledCourses.map(course => {
      // Find payments for this course in current month
      const currentMonthPayments = payments.filter(payment => 
        payment.studentId === studentId &&
        payment.courseId === course.courseId &&
        new Date(payment.createdAt).getMonth() + 1 === currentMonth &&
        new Date(payment.createdAt).getFullYear() === currentYear
      );
      
      // Calculate total paid for this course this month
      const totalPaid = currentMonthPayments.reduce((sum, payment) => sum + payment.amount, 0);
      
      // Check if fully paid (amount >= monthly fee)
      const isPaid = totalPaid >= course.monthlyFee;
      
      return {
        courseId: course.courseId,
        courseName: course.courseName,
        subject: course.subject,
        grade: course.grade,
        teacherName: course.teacherName,
        monthlyFee: course.monthlyFee,
        totalPaid: totalPaid,
        isPaid: isPaid,
        payments: currentMonthPayments,
        remainingAmount: Math.max(0, course.monthlyFee - totalPaid)
      };
    });
    
    res.json({
      message: `Payment status for student ${studentId}`,
      studentId: studentId,
      studentName: student.studentName,
      currentMonth: currentMonth,
      currentYear: currentYear,
      coursePaymentStatus: coursePaymentStatus
    });
  } catch (error) {
    console.error('Error getting payment status:', error);
    res.status(500).json({
      message: 'Error getting payment status'
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: err.message
  });
});

// Catch-all handler: send back React's index.html file for any non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
  console.log(`🏥 Health check at http://localhost:${PORT}/api/health`);
});

module.exports = app;
