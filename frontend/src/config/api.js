// Backend API Configuration
const config = {
  // Backend API base URL
  API_BASE_URL: 'https://smartclass.nexgenai.asia/api',
//   API_BASE_URL: 'http://localhost:5555/api',
  
  // Individual API endpoints
  ENDPOINTS: {
    // Students
    STUDENTS: '/students',
    STUDENT_BY_ID: (id) => `/students/${id}`,
    
    // Teachers
    TEACHERS: '/teachers',
    TEACHER_BY_ID: (id) => `/teachers/${id}`,
    TEACHER_INCOME: (id) => `/teachers/${id}/income`,
    TEACHER_PAID_AMOUNT: (id) => `/teachers/${id}/paid-amount`,
    
    // Courses
    COURSES: '/courses',
    COURSE_BY_ID: (id) => `/courses/${id}`,
    
    // Payments
    PAYMENTS: '/payments',
    PAYMENT_BY_ID: (id) => `/payments/${id}`,
    PAYMENTS_BY_STUDENT: (studentId) => `/payments/student/${studentId}`,
    PAYMENT_STATUS: (studentId) => `/payments/status/${studentId}`,
    
    // Dashboard
    CLASSES_COUNT: '/classes/count',
    
    // Health
    HEALTH: '/health'
  }
};

export default config;
