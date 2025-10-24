import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Button, Modal, Form, Row, Col, Alert, Pagination, Card, Badge } from 'react-bootstrap';
import config from '../config/api';
import QRCode from 'qrcode';

const Students = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [courseSearchTerm, setCourseSearchTerm] = useState('');
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalStudents: 0,
    limit: 15,
    hasNextPage: false,
    hasPrevPage: false
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [formData, setFormData] = useState({
    studentName: '',
    school: '',
    grade: '',
    dob: '',
    parentsName: '',
    contactNumber: '',
    whatsappNumber: '',
    courses: []
  });
  const [loading, setLoading] = useState(false);

  const handleBackClick = () => {
    navigate('/');
  };

  // Fetch students data
  const fetchStudents = async (page = 1) => {
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.STUDENTS}?page=${page}&limit=15`);
      const data = await response.json();
      setStudents(data.students || []);
      setPagination(data.pagination || {
        currentPage: 1,
        totalPages: 1,
        totalStudents: 0,
        limit: 15,
        hasNextPage: false,
        hasPrevPage: false
      });
      setCurrentPage(page);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  // Fetch courses data for dropdown
  const fetchCourses = async () => {
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.COURSES}`);
      const data = await response.json();
      setCourses(data.courses || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  useEffect(() => {
    fetchStudents(1);
    fetchCourses();
  }, []);

  // Filter courses based on search term
  useEffect(() => {
    if (courseSearchTerm) {
      const filtered = courses.filter(course => 
        course.courseName.toLowerCase().includes(courseSearchTerm.toLowerCase()) ||
        course.teacherName.toLowerCase().includes(courseSearchTerm.toLowerCase()) ||
        course.subject.toLowerCase().includes(courseSearchTerm.toLowerCase())
      );
      setFilteredCourses(filtered);
    } else {
      setFilteredCourses(courses);
    }
  }, [courses, courseSearchTerm]);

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
        ? `${config.API_BASE_URL}${config.ENDPOINTS.STUDENTS}`
        : `${config.API_BASE_URL}${config.ENDPOINTS.STUDENT_BY_ID(selectedStudent.userId)}`;
      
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
                console.log(`Student ${modalMode === 'add' ? 'added' : 'updated'}:`, result);
                setShowModal(false);
                resetForm();
                fetchStudents(currentPage); // Refresh the current page
      } else {
        const error = await response.json();
        alert('Error: ' + error.message);
      }
    } catch (error) {
      console.error(`Error ${modalMode === 'add' ? 'adding' : 'updating'} student:`, error);
      alert(`Error ${modalMode === 'add' ? 'adding' : 'updating'} student`);
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      studentName: '',
      school: '',
      grade: '',
      dob: '',
      parentsName: '',
      contactNumber: '',
      whatsappNumber: '',
      courses: []
    });
    setCourseSearchTerm('');
    setSelectedStudent(null);
    setModalMode('add');
  };

  // Handle add student
  const handleAddStudent = () => {
    resetForm();
    setModalMode('add');
    setShowModal(true);
  };

  // Generate QR code
  const generateQRCode = async (userId) => {
    try {
      const qrCodeDataURL = await QRCode.toDataURL(userId, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      setQrCodeUrl(qrCodeDataURL);
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  // Handle view action
  const handleView = (student) => {
    setSelectedStudent(student);
    generateQRCode(student.userId);
    setShowViewModal(true);
  };

  // Handle edit action
  const handleEdit = (student) => {
    setSelectedStudent(student);
    setFormData({
      studentName: student.studentName,
      school: student.school,
      grade: student.grade,
      dob: student.dob,
      parentsName: student.parentsName,
      contactNumber: student.contactNumber,
      whatsappNumber: student.whatsappNumber,
      courses: student.courses || []
    });
    setModalMode('edit');
    setShowModal(true);
  };

  // Handle delete action
  const handleDelete = (student) => {
    setSelectedStudent(student);
    setShowDeleteModal(true);
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!selectedStudent) return;

    setLoading(true);
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.STUDENT_BY_ID(selectedStudent.userId)}`, {
        method: 'DELETE',
      });

              if (response.ok) {
                console.log('Student deleted successfully');
                setShowDeleteModal(false);
                setSelectedStudent(null);
                fetchStudents(currentPage); // Refresh the current page
      } else {
        const error = await response.json();
        alert('Error: ' + error.message);
      }
    } catch (error) {
      console.error('Error deleting student:', error);
      alert('Error deleting student');
    } finally {
      setLoading(false);
    }
  };

  // Handle page change
  const handlePageChange = (pageNumber) => {
    fetchStudents(pageNumber);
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
      
              {/* Page Title with Add Student Button */}
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h2 className="mb-0 page-title">Students</h2>
                  <p className="text-muted mb-0">
                    Showing {students.length} of {pagination.totalStudents} students
                  </p>
                </div>
                <Button
                  variant="dark"
                  onClick={handleAddStudent}
                  className="add-student-btn"
                >
                  Add Student
                </Button>
              </div>

      {/* Desktop Table */}
      <div className="table-responsive d-none d-md-block">
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Reg No</th>
              <th>Grade</th>
              <th>School</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center text-muted">
                  No students found. Add a student to get started.
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student.userId}>
                  <td className="student-name-cell">{student.studentName}</td>
                  <td className="reg-no-cell">{student.userId}</td>
                  <td className="grade-cell">{student.grade}</td>
                  <td className="school-cell">{student.school}</td>
                  <td className="actions-cell">
                    <div className="btn-group">
                      <Button 
                        variant="outline-primary" 
                        size="sm" 
                        className="me-1"
                        onClick={() => handleView(student)}
                      >
                        View
                      </Button>
                      <Button 
                        variant="outline-secondary" 
                        size="sm"
                        className="me-1"
                        onClick={() => handleEdit(student)}
                      >
                        Edit
                      </Button>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleDelete(student)}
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
        {students.length === 0 ? (
          <div className="text-center text-muted p-4">
            No students found. Add a student to get started.
          </div>
        ) : (
          <div className="mobile-student-list">
            {students.map((student) => (
              <div key={student.userId} className="mobile-student-card">
                <div className="student-info">
                  <h6 className="student-name mb-1">{student.studentName}</h6>
                  <div className="student-details text-muted small">
                    <span className="reg-no">ID: {student.userId}</span>
                    <span className="mx-2">•</span>
                    <span className="grade">Grade: {student.grade}</span>
                    <span className="mx-2">•</span>
                    <span className="school">{student.school}</span>
                  </div>
                </div>
                <div className="student-actions">
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    className="me-2"
                    onClick={() => handleView(student)}
                  >
                    View
                  </Button>
                  <Button 
                    variant="outline-secondary" 
                    size="sm"
                    onClick={() => handleEdit(student)}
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

              {/* Add/Edit Student Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{modalMode === 'add' ? 'Add New Student' : 'Edit Student'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Student Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="studentName"
                    value={formData.studentName}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>School *</Form.Label>
                  <Form.Control
                    type="text"
                    name="school"
                    value={formData.school}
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
                  <Form.Label>Date of Birth *</Form.Label>
                  <Form.Control
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Parents Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="parentsName"
                    value={formData.parentsName}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Contact Number *</Form.Label>
                  <Form.Control
                    type="tel"
                    name="contactNumber"
                    value={formData.contactNumber}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>WhatsApp Number</Form.Label>
                  <Form.Control
                    type="tel"
                    name="whatsappNumber"
                    value={formData.whatsappNumber}
                    onChange={handleInputChange}
                    placeholder="Leave empty to use contact number"
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>Enrolled Courses</Form.Label>
                  
                  {/* Enhanced Course Selection */}
                  <div className="mb-3">
                    <Form.Label>Select Courses</Form.Label>
                    
                    {/* Course Search */}
                    <Form.Control
                      type="text"
                      placeholder="Search courses by name, teacher, or subject..."
                      value={courseSearchTerm}
                      onChange={(e) => setCourseSearchTerm(e.target.value)}
                      className="mb-2"
                    />
                    
                    {/* Course Selection Controls */}
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div>
                        <Button 
                          variant="outline-primary" 
                          size="sm" 
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              courses: filteredCourses.map(course => course.courseId)
                            }));
                          }}
                          disabled={filteredCourses.length === 0}
                        >
                          Select All Visible
                        </Button>
                        <Button 
                          variant="outline-secondary" 
                          size="sm" 
                          className="ms-2"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              courses: []
                            }));
                          }}
                        >
                          Clear All
                        </Button>
                      </div>
                      <small className="text-muted">
                        {formData.courses.length} course(s) selected
                      </small>
                    </div>
                    
                    {/* Course Selection Cards */}
                    <div className="course-selection-container" style={{ 
                      maxHeight: '250px', 
                      overflowY: 'auto', 
                      border: '1px solid #dee2e6', 
                      borderRadius: '0.375rem', 
                      padding: '10px',
                      backgroundColor: '#f8f9fa'
                    }}>
                      {filteredCourses.length > 0 ? (
                        filteredCourses.map((course) => {
                          const isSelected = formData.courses.includes(course.courseId);
                          return (
                            <Card 
                              key={course.courseId} 
                              className={`mb-2 cursor-pointer ${isSelected ? 'border-success bg-light' : 'border-light'}`}
                              onClick={() => {
                                if (isSelected) {
                                  setFormData(prev => ({
                                    ...prev,
                                    courses: prev.courses.filter(id => id !== course.courseId)
                                  }));
                                } else {
                                  setFormData(prev => ({
                                    ...prev,
                                    courses: [...prev.courses, course.courseId]
                                  }));
                                }
                              }}
                              style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                            >
                              <Card.Body className="p-2">
                                <div className="d-flex justify-content-between align-items-start">
                                  <div className="flex-grow-1">
                                    <h6 className={`mb-0 ${isSelected ? 'text-success' : 'text-dark'}`}>
                                      {course.courseName}
                                      {isSelected && <Badge bg="success" className="ms-2">Selected</Badge>}
                                    </h6>
                                  </div>
                                  <div className="text-end">
                                    <Form.Check
                                      type="checkbox"
                                      checked={isSelected}
                                      onChange={() => {}} // Handled by card click
                                      className="mt-1"
                                    />
                                  </div>
                                </div>
                              </Card.Body>
                            </Card>
                          );
                        })
                      ) : (
                        <div className="text-center text-muted p-3">
                          <p>No courses found</p>
                          <small>Try adjusting your search terms</small>
                        </div>
                      )}
                    </div>
                    
                    <Form.Text className="text-muted">
                      <strong>💡 How to select courses:</strong> Click on any course card to select/deselect it. 
                      Use the search box to filter courses by name, teacher, or subject.
                    </Form.Text>
                  </div>
                  
                  {/* Selected Courses Display */}
                  {formData.courses.length > 0 && (
                    <div className="mt-3">
                      <h6 className="text-success">
                        <i className="fas fa-check-circle me-1"></i>
                        Selected Courses ({formData.courses.length})
                      </h6>
                      <div className="row">
                        {formData.courses.map((courseId) => {
                          const course = courses.find(c => c.courseId === courseId);
                          return course ? (
                            <div key={courseId} className="col-md-6 mb-2">
                              <div className="card border-success">
                                <div className="card-body p-2">
                                  <h6 className="card-title text-success mb-1">{course.courseName}</h6>
                                  <small className="text-muted">
                                    <strong>Teacher:</strong> {course.teacherName}<br/>
                                    <strong>Subject:</strong> {course.subject} | <strong>Grade:</strong> {course.grade}<br/>
                                    <strong>Monthly Fee:</strong> Rs. {course.monthlyFee?.toLocaleString() || '0'}
                                  </small>
                                </div>
                              </div>
                            </div>
                          ) : null;
                        })}
                      </div>
                      <div className="mt-2 p-2 bg-light rounded">
                        <small>
                          <strong>Total Monthly Fee:</strong> Rs. {formData.courses.reduce((total, courseId) => {
                            const course = courses.find(c => c.courseId === courseId);
                            return total + (course?.monthlyFee || 0);
                          }, 0).toLocaleString()}
                        </small>
                      </div>
                    </div>
                  )}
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
                {loading ? (modalMode === 'add' ? 'Adding...' : 'Updating...') : (modalMode === 'add' ? 'Add Student' : 'Update Student')}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* View Student Modal */}
      <Modal show={showViewModal} onHide={() => setShowViewModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Student Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedStudent && (
            <div className="student-details">
              <Row>
                <Col md={8}>
                  <Row>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Student Name:</strong>
                        <p className="mb-0">{selectedStudent.studentName}</p>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Registration Number:</strong>
                        <p className="mb-0">{selectedStudent.userId}</p>
                      </div>
                    </Col>
                  </Row>
                  
                  <Row>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>School:</strong>
                        <p className="mb-0">{selectedStudent.school}</p>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Grade:</strong>
                        <p className="mb-0">{selectedStudent.grade}</p>
                      </div>
                    </Col>
                  </Row>
                  
                  <Row>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Date of Birth:</strong>
                        <p className="mb-0">{new Date(selectedStudent.dob).toLocaleDateString()}</p>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Parents Name:</strong>
                        <p className="mb-0">{selectedStudent.parentsName}</p>
                      </div>
                    </Col>
                  </Row>
                  
                  <Row>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Contact Number:</strong>
                        <p className="mb-0">{selectedStudent.contactNumber}</p>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>WhatsApp Number:</strong>
                        <p className="mb-0">{selectedStudent.whatsappNumber}</p>
                      </div>
                    </Col>
                  </Row>
                  
                  <Row>
                    <Col md={12}>
                      <div className="detail-item mb-3">
                        <strong>Enrolled Courses:</strong>
                        {selectedStudent.courses && selectedStudent.courses.length > 0 ? (
                          <div className="mt-2">
                            {selectedStudent.courses.map((courseId) => {
                              const course = courses.find(c => c.courseId === courseId);
                              return course ? (
                                <div key={courseId} className="badge bg-primary me-2 mb-2">
                                  {course.courseName} - {course.teacherName}
                                </div>
                              ) : null;
                            })}
                          </div>
                        ) : (
                          <p className="mb-0 text-muted">No courses enrolled</p>
                        )}
                      </div>
                    </Col>
                  </Row>
                  
                  <Row>
                    <Col md={12}>
                      <div className="detail-item mb-3">
                        <strong>Created At:</strong>
                        <p className="mb-0">{new Date(selectedStudent.createdAt).toLocaleString()}</p>
                      </div>
                    </Col>
                  </Row>
                </Col>
                
                <Col md={4}>
                  <div className="qr-code-section text-center">
                    <h6 className="mb-3">Student QR Code</h6>
                    {qrCodeUrl ? (
                      <div className="qr-code-container">
                        <img 
                          src={qrCodeUrl} 
                          alt={`QR Code for ${selectedStudent.userId}`}
                          className="qr-code-image"
                        />
                        <p className="mt-2 text-muted small">
                          ID: {selectedStudent.userId}
                        </p>
                      </div>
                    ) : (
                      <div className="qr-code-placeholder">
                        <p className="text-muted">Generating QR Code...</p>
                      </div>
                    )}
                  </div>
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
            <strong>Are you sure you want to delete this student?</strong>
          </Alert>
          {selectedStudent && (
            <div className="student-info">
              <p><strong>Student Name:</strong> {selectedStudent.studentName}</p>
              <p><strong>Registration Number:</strong> {selectedStudent.userId}</p>
              <p><strong>School:</strong> {selectedStudent.school}</p>
              <p><strong>Grade:</strong> {selectedStudent.grade}</p>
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
            {loading ? 'Deleting...' : 'Delete Student'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Students;
