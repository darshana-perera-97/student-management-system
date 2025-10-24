import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import config from '../config/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [studentCount, setStudentCount] = useState(0);
  const [teacherCount, setTeacherCount] = useState(0);
  const [courseCount, setCourseCount] = useState(0);
  const [classesCount, setClassesCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const handleCardClick = (path) => {
    navigate(path);
  };

  // Fetch student count from backend
  const fetchStudentCount = async () => {
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.STUDENTS}?page=1&limit=1`);
      const data = await response.json();
      setStudentCount(data.pagination?.totalStudents || 0);
    } catch (error) {
      console.error('Error fetching student count:', error);
      setStudentCount(0);
    }
  };

  // Fetch teacher count from backend
  const fetchTeacherCount = async () => {
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.TEACHERS}?page=1&limit=1`);
      const data = await response.json();
      setTeacherCount(data.pagination?.totalTeachers || 0);
    } catch (error) {
      console.error('Error fetching teacher count:', error);
      setTeacherCount(0);
    }
  };

  // Fetch course count from backend
  const fetchCourseCount = async () => {
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.COURSES}?page=1&limit=1`);
      const data = await response.json();
      setCourseCount(data.pagination?.totalCourses || 0);
    } catch (error) {
      console.error('Error fetching course count:', error);
      setCourseCount(0);
    }
  };

  // Fetch classes count from backend (courses with enrolled students)
  const fetchClassesCount = async () => {
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.CLASSES_COUNT}`);
      const data = await response.json();
      setClassesCount(data.totalClasses || 0);
    } catch (error) {
      console.error('Error fetching classes count:', error);
      setClassesCount(0);
    }
  };

  // Fetch all counts
  const fetchAllCounts = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchStudentCount(),
        fetchTeacherCount(),
        fetchCourseCount(),
        fetchClassesCount()
      ]);
    } catch (error) {
      console.error('Error fetching counts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllCounts();
  }, []);

  return (
    <div className="container p-4 page-container">
      <h2 className="mb-4 page-title">Dashboard</h2>

      {/* Analytics Section */}
      <div className="mb-4">
        <h3 className="analytics-section-title mb-3">System Overview</h3>

        {/* Analytics Cards */}
        <Row>
          <Col md={3} sm={6} className="mb-3">
            <Card className="h-100 analytics-card">
              <Card.Body className="text-center">
                <Card.Title className="analytics-number">
                  {loading ? '...' : studentCount}
                </Card.Title>
                <Card.Text className="analytics-label">No. of Students</Card.Text>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3} sm={6} className="mb-3">
            <Card className="h-100 analytics-card">
              <Card.Body className="text-center">
                <Card.Title className="analytics-number">
                  {loading ? '...' : teacherCount}
                </Card.Title>
                <Card.Text className="analytics-label">No. of Teachers</Card.Text>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3} sm={6} className="mb-3">
            <Card className="h-100 analytics-card">
              <Card.Body className="text-center">
                <Card.Title className="analytics-number">
                  {loading ? '...' : courseCount}
                </Card.Title>
                <Card.Text className="analytics-label">No. of Courses</Card.Text>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3} sm={6} className="mb-3">
            <Card className="h-100 analytics-card">
              <Card.Body className="text-center">
                <Card.Title className="analytics-number">
                  {loading ? '...' : classesCount}
                </Card.Title>
                <Card.Text className="analytics-label">No. of Classes</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>

      {/* Navigation Section */}
      <div className="mb-4">
        <h3 className="analytics-section-title mb-3">Quick Access</h3>

        {/* Navigation Cards */}
        <Row>
          <Col md={3} sm={6} className="mb-3">
            <Card className="h-100 navigation-card">
              <Card.Body className="text-center d-flex flex-column">
                <div className="flex-grow-1">
                  <Card.Title className="navigation-title">Students</Card.Title>
                  <Card.Text className="navigation-subtitle">Manage student records</Card.Text>
                </div>
                 <Button
                   variant="outline-dark"
                   size="sm"
                   onClick={() => handleCardClick('/students')}
                   className="mt-2"
                 >
                   View More
                 </Button>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3} sm={6} className="mb-3">
            <Card className="h-100 navigation-card">
              <Card.Body className="text-center d-flex flex-column">
                <div className="flex-grow-1">
                  <Card.Title className="navigation-title">Teachers</Card.Title>
                  <Card.Text className="navigation-subtitle">Manage teacher records</Card.Text>
                </div>
                 <Button
                   variant="outline-dark"
                   size="sm"
                   onClick={() => handleCardClick('/teachers')}
                   className="mt-4"
                 >
                   View More
                 </Button>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3} sm={6} className="mb-3">
            <Card className="h-100 navigation-card">
              <Card.Body className="text-center d-flex flex-column">
                <div className="flex-grow-1">
                  <Card.Title className="navigation-title">Courses</Card.Title>
                  <Card.Text className="navigation-subtitle">Manage course information</Card.Text>
                </div>
                 <Button
                   variant="outline-dark"
                   size="sm"
                   onClick={() => handleCardClick('/courses')}
                   className="mt-2"
                 >
                   View More
                 </Button>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3} sm={6} className="mb-3">
            <Card className="h-100 navigation-card">
              <Card.Body className="text-center d-flex flex-column">
                <div className="flex-grow-1">
                  <Card.Title className="navigation-title">Payments</Card.Title>
                  <Card.Text className="navigation-subtitle">Manage payment records</Card.Text>
                </div>
                 <Button
                   variant="outline-dark"
                   size="sm"
                   onClick={() => handleCardClick('/payments')}
                   className="mt-2"
                 >
                   View More
                 </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default Dashboard;
