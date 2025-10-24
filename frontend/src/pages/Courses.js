import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Button, Modal, Form, Row, Col, Alert, Pagination } from 'react-bootstrap';
import config from '../config/api';

const Courses = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCourses: 0,
    limit: 15,
    hasNextPage: false,
    hasPrevPage: false
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showStudentsModal, setShowStudentsModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseStudents, setCourseStudents] = useState([]);
  const [formData, setFormData] = useState({
    courseName: '',
    subject: '',
    grade: '',
    teacherId: '',
    monthlyFee: '',
    quota: ''
  });
  const [loading, setLoading] = useState(false);

  const handleBackClick = () => {
    navigate('/');
  };

  // Fetch courses data
  const fetchCourses = async (page = 1) => {
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.COURSES}?page=${page}&limit=15`);
      const data = await response.json();
      setCourses(data.courses || []);
      setPagination(data.pagination || {
        currentPage: 1,
        totalPages: 1,
        totalCourses: 0,
        limit: 15,
        hasNextPage: false,
        hasPrevPage: false
      });
      setCurrentPage(page);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  // Fetch teachers data for dropdown
  const fetchTeachers = async () => {
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.TEACHERS}`);
      const data = await response.json();
      setTeachers(data.teachers || []);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  useEffect(() => {
    fetchCourses(1);
    fetchTeachers();
  }, []);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = modalMode === 'add' 
        ? `${config.API_BASE_URL}${config.ENDPOINTS.COURSES}`
        : `${config.API_BASE_URL}${config.ENDPOINTS.COURSE_BY_ID(selectedCourse.courseId)}`;
      
      const method = modalMode === 'add' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const result = await response.json();
        console.log(`Course ${modalMode === 'add' ? 'added' : 'updated'}:`, result);
        setShowModal(false);
        resetForm();
        fetchCourses(currentPage); // Refresh the current page
      } else {
        const error = await response.json();
        alert('Error: ' + error.message);
      }
    } catch (error) {
      console.error(`Error ${modalMode === 'add' ? 'adding' : 'updating'} course:`, error);
      alert(`Error ${modalMode === 'add' ? 'adding' : 'updating'} course`);
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      courseName: '',
      subject: '',
      grade: '',
      teacherId: '',
      monthlyFee: '',
      quota: ''
    });
    setSelectedCourse(null);
    setModalMode('add');
  };

  // Handle add course
  const handleAddCourse = () => {
    resetForm();
    setModalMode('add');
    setShowModal(true);
  };

  // Handle view action
  const handleView = (course) => {
    setSelectedCourse(course);
    setShowViewModal(true);
  };

  // Handle edit action
  const handleEdit = (course) => {
    setSelectedCourse(course);
    setFormData({
      courseName: course.courseName,
      subject: course.subject,
      grade: course.grade,
      teacherId: course.teacherId,
      monthlyFee: course.monthlyFee ? course.monthlyFee.toString() : '',
      quota: course.quota ? course.quota.toString() : ''
    });
    setModalMode('edit');
    setShowModal(true);
  };

  // Handle view students action
  const handleViewStudents = async (course) => {
    setSelectedCourse(course);
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.STUDENTS}`);
      const data = await response.json();
      const students = data.students || [];
      
      // Filter students who are enrolled in this course
      const enrolledStudents = students.filter(student => 
        student.courses && student.courses.includes(course.courseId)
      );
      
      setCourseStudents(enrolledStudents);
      setShowStudentsModal(true);
    } catch (error) {
      console.error('Error fetching students:', error);
      setCourseStudents([]);
      setShowStudentsModal(true);
    }
  };

  // Handle delete action
  const handleDelete = (course) => {
    setSelectedCourse(course);
    setShowDeleteModal(true);
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!selectedCourse) return;

    setLoading(true);
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.COURSE_BY_ID(selectedCourse.courseId)}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        console.log('Course deleted successfully');
        setShowDeleteModal(false);
        setSelectedCourse(null);
        fetchCourses(currentPage); // Refresh the current page
      } else {
        const error = await response.json();
        alert('Error: ' + error.message);
      }
    } catch (error) {
      console.error('Error deleting course:', error);
      alert('Error deleting course');
    } finally {
      setLoading(false);
    }
  };

  // Handle page change
  const handlePageChange = (pageNumber) => {
    fetchCourses(pageNumber);
  };

  // Generate pagination items
  const renderPaginationItems = () => {
    const items = [];
    const { currentPage, totalPages } = pagination;
    
    // If only one page, show just the page number
    if (totalPages === 1) {
      items.push(
        <Pagination.Item key={1} active>
          1
        </Pagination.Item>
      );
      return items;
    }
    
    // Previous button
    items.push(
      <Pagination.Prev 
        key="prev" 
        disabled={!pagination.hasPrevPage}
        onClick={() => handlePageChange(currentPage - 1)}
      />
    );
    
    // Page numbers
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);
    
    if (startPage > 1) {
      items.push(
        <Pagination.Item key={1} onClick={() => handlePageChange(1)}>
          1
        </Pagination.Item>
      );
      if (startPage > 2) {
        items.push(<Pagination.Ellipsis key="ellipsis1" />);
      }
    }
    
    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <Pagination.Item 
          key={i} 
          active={i === currentPage}
          onClick={() => handlePageChange(i)}
        >
          {i}
        </Pagination.Item>
      );
    }
    
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        items.push(<Pagination.Ellipsis key="ellipsis2" />);
      }
      items.push(
        <Pagination.Item key={totalPages} onClick={() => handlePageChange(totalPages)}>
          {totalPages}
        </Pagination.Item>
      );
    }
    
    // Next button
    items.push(
      <Pagination.Next 
        key="next" 
        disabled={!pagination.hasNextPage}
        onClick={() => handlePageChange(currentPage + 1)}
      />
    );
    
    return items;
  };

  return (
    <div className="container p-4 page-container">
      <button 
        className="back-button mb-3"
        onClick={handleBackClick}
      >
        Back to Dashboard
      </button>
      
      {/* Page Title with Add Course Button */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-0 page-title">Courses</h2>
          <p className="text-muted mb-0">
            Showing {courses.length} of {pagination.totalCourses} courses
          </p>
        </div>
        <Button
          variant="dark"
          onClick={handleAddCourse}
          className="add-student-btn"
        >
          Add Course
        </Button>
      </div>

      {/* Desktop Table */}
      <div className="table-responsive d-none d-md-block">
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Course Name</th>
              <th>Course ID</th>
              <th>Subject</th>
              <th>Grade</th>
              <th>Teacher Name</th>
              <th>Monthly Fee</th>
              <th>Quota (%)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center text-muted">
                  No courses found. Add a course to get started.
                </td>
              </tr>
            ) : (
              courses.map((course) => (
                <tr key={course.courseId}>
                  <td className="student-name-cell">{course.courseName}</td>
                  <td className="reg-no-cell">{course.courseId}</td>
                  <td className="grade-cell">{course.subject}</td>
                  <td className="school-cell">{course.grade}</td>
                  <td className="school-cell">{course.teacherName}</td>
                  <td className="school-cell">Rs. {course.monthlyFee ? course.monthlyFee.toLocaleString() : '0'}</td>
                  <td className="school-cell">{course.quota || 'N/A'}%</td>
                  <td className="actions-cell">
                    <div className="btn-group">
                      <Button 
                        variant="outline-info" 
                        size="sm" 
                        className="me-1"
                        onClick={() => handleViewStudents(course)}
                      >
                        Students
                      </Button>
                      <Button 
                        variant="outline-primary" 
                        size="sm" 
                        className="me-1"
                        onClick={() => handleView(course)}
                      >
                        View
                      </Button>
                      <Button 
                        variant="outline-secondary" 
                        size="sm"
                        className="me-1"
                        onClick={() => handleEdit(course)}
                      >
                        Edit
                      </Button>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleDelete(course)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </div>

      {/* Mobile Table */}
      <div className="d-md-none">
        {courses.length === 0 ? (
          <div className="text-center text-muted p-4">
            No courses found. Add a course to get started.
          </div>
        ) : (
          <div className="mobile-student-list">
            {courses.map((course) => (
              <div key={course.courseId} className="mobile-student-card">
                <div className="student-info">
                  <h6 className="student-name mb-1">{course.courseName}</h6>
                  <div className="student-details text-muted small">
                    <span className="reg-no">ID: {course.courseId}</span>
                    <span className="mx-2">•</span>
                    <span className="grade">Subject: {course.subject}</span>
                    <span className="mx-2">•</span>
                    <span className="school">Grade: {course.grade}</span>
                    <span className="mx-2">•</span>
                    <span className="school">Teacher: {course.teacherName}</span>
                    <span className="mx-2">•</span>
                    <span className="school">Fee: Rs. {course.monthlyFee ? course.monthlyFee.toLocaleString() : '0'}</span>
                    <span className="mx-2">•</span>
                    <span className="school">Quota: {course.quota || 'N/A'}%</span>
                  </div>
                </div>
                <div className="student-actions">
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    className="me-2"
                    onClick={() => handleView(course)}
                  >
                    View
                  </Button>
                  <Button 
                    variant="outline-secondary" 
                    size="sm"
                    onClick={() => handleEdit(course)}
                  >
                    Edit
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="d-flex justify-content-center mt-4">
        <Pagination>
          {renderPaginationItems()}
        </Pagination>
      </div>

      {/* Add/Edit Course Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{modalMode === 'add' ? 'Add New Course' : 'Edit Course'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Course Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="courseName"
                    value={formData.courseName}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Subject *</Form.Label>
                  <Form.Control
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Grade *</Form.Label>
                  <Form.Control
                    type="text"
                    name="grade"
                    value={formData.grade}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Teacher *</Form.Label>
                  <Form.Select
                    name="teacherId"
                    value={formData.teacherId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select a teacher</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.teacherId} value={teacher.teacherId}>
                        {teacher.teacherName} - {teacher.subject}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>Monthly Fee (LKR) *</Form.Label>
                  <Form.Control
                    type="number"
                    name="monthlyFee"
                    value={formData.monthlyFee}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="Enter monthly fee in LKR"
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>Quota for Teacher (%) *</Form.Label>
                  <Form.Control
                    type="number"
                    name="quota"
                    value={formData.quota}
                    onChange={handleInputChange}
                    required
                    min="1"
                    max="100"
                    placeholder="Enter percentage of monthly fee for teacher (1-100)"
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <div className="d-flex justify-content-end">
              <Button 
                variant="outline-secondary" 
                className="me-2" 
                onClick={() => setShowModal(false)}
              >
                Cancel
              </Button>
              <Button 
                variant="dark" 
                type="submit" 
                disabled={loading}
              >
                {loading ? (modalMode === 'add' ? 'Adding...' : 'Updating...') : (modalMode === 'add' ? 'Add Course' : 'Update Course')}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* View Course Modal */}
      <Modal show={showViewModal} onHide={() => setShowViewModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Course Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedCourse && (
            <div className="student-details">
              <Row>
                <Col md={8}>
                  <Row>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Course Name:</strong>
                        <p className="mb-0">{selectedCourse.courseName}</p>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Course ID:</strong>
                        <p className="mb-0">{selectedCourse.courseId}</p>
                      </div>
                    </Col>
                  </Row>
                  
                  <Row>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Subject:</strong>
                        <p className="mb-0">{selectedCourse.subject}</p>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Grade:</strong>
                        <p className="mb-0">{selectedCourse.grade}</p>
                      </div>
                    </Col>
                  </Row>
                  
                  <Row>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Teacher Name:</strong>
                        <p className="mb-0">{selectedCourse.teacherName}</p>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Monthly Fee:</strong>
                        <p className="mb-0">Rs. {selectedCourse.monthlyFee ? selectedCourse.monthlyFee.toLocaleString() : '0'}</p>
                      </div>
                    </Col>
                  </Row>
                  
                  <Row>
                    <Col md={12}>
                      <div className="detail-item mb-3">
                        <strong>Created At:</strong>
                        <p className="mb-0">{new Date(selectedCourse.createdAt).toLocaleString()}</p>
                      </div>
                    </Col>
                  </Row>
                  
                  {selectedCourse.updatedAt && (
                    <Row>
                      <Col md={12}>
                        <div className="detail-item mb-3">
                          <strong>Updated At:</strong>
                          <p className="mb-0">{new Date(selectedCourse.updatedAt).toLocaleString()}</p>
                        </div>
                      </Col>
                    </Row>
                  )}
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShowViewModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="warning">
            <strong>Are you sure you want to delete this course?</strong>
          </Alert>
          {selectedCourse && (
            <div className="student-info">
              <p><strong>Course Name:</strong> {selectedCourse.courseName}</p>
              <p><strong>Course ID:</strong> {selectedCourse.courseId}</p>
              <p><strong>Subject:</strong> {selectedCourse.subject}</p>
              <p><strong>Grade:</strong> {selectedCourse.grade}</p>
              <p><strong>Teacher:</strong> {selectedCourse.teacherName}</p>
            </div>
          )}
          <p className="text-danger mt-3">
            <strong>This action cannot be undone.</strong>
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="outline-secondary" 
            onClick={() => setShowDeleteModal(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={confirmDelete}
            disabled={loading}
          >
            {loading ? 'Deleting...' : 'Delete Course'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Students List Modal */}
      <Modal show={showStudentsModal} onHide={() => setShowStudentsModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Students Enrolled in {selectedCourse?.courseName}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {courseStudents.length === 0 ? (
            <div className="text-center text-muted p-4">
              <p>No students enrolled in this course yet.</p>
              <small>Students need to be enrolled in courses through the Students page.</small>
            </div>
          ) : (
            <div>
              <div className="mb-3">
                <strong>Course Details:</strong>
                <p className="mb-1">
                  <strong>Course:</strong> {selectedCourse?.courseName} | 
                  <strong> Subject:</strong> {selectedCourse?.subject} | 
                  <strong> Grade:</strong> {selectedCourse?.grade} | 
                  <strong> Monthly Fee:</strong> Rs. {selectedCourse?.monthlyFee?.toLocaleString()} |
                  <strong> Quota:</strong> {selectedCourse?.quota || 'N/A'}%
                </p>
              </div>
              
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Student ID</th>
                    <th>School</th>
                    <th>Grade</th>
                    <th>Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {courseStudents.map((student) => (
                    <tr key={student.userId}>
                      <td>{student.studentName}</td>
                      <td>{student.userId}</td>
                      <td>{student.school}</td>
                      <td>{student.grade}</td>
                      <td>{student.contactNumber}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              
              
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShowStudentsModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Courses;
