import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Button, Modal, Form, Row, Col, Alert, Pagination } from 'react-bootstrap';
import config from '../config/api';

const Teachers = () => {
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalTeachers: 0,
    limit: 15,
    hasNextPage: false,
    hasPrevPage: false
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [teacherIncomeData, setTeacherIncomeData] = useState(null);
  const [paidAmount, setPaidAmount] = useState('');
  const [formData, setFormData] = useState({
    teacherName: '',
    subject: ''
  });
  const [loading, setLoading] = useState(false);

  const handleBackClick = () => {
    navigate('/');
  };

  // Fetch teachers data
  const fetchTeachers = async (page = 1) => {
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.TEACHERS}?page=${page}&limit=15`);
      const data = await response.json();
      setTeachers(data.teachers || []);
      setPagination(data.pagination || {
        currentPage: 1,
        totalPages: 1,
        totalTeachers: 0,
        limit: 15,
        hasNextPage: false,
        hasPrevPage: false
      });
      setCurrentPage(page);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  useEffect(() => {
    fetchTeachers(1);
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
        ? `${config.API_BASE_URL}${config.ENDPOINTS.TEACHERS}`
        : `${config.API_BASE_URL}${config.ENDPOINTS.TEACHER_BY_ID(selectedTeacher.teacherId)}`;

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
        console.log(`Teacher ${modalMode === 'add' ? 'added' : 'updated'}:`, result);
        setShowModal(false);
        resetForm();
        fetchTeachers(currentPage); // Refresh the current page
      } else {
        const error = await response.json();
        alert('Error: ' + error.message);
      }
    } catch (error) {
      console.error(`Error ${modalMode === 'add' ? 'adding' : 'updating'} teacher:`, error);
      alert(`Error ${modalMode === 'add' ? 'adding' : 'updating'} teacher`);
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      teacherName: '',
      subject: ''
    });
    setSelectedTeacher(null);
    setModalMode('add');
  };

  // Handle add teacher
  const handleAddTeacher = () => {
    resetForm();
    setModalMode('add');
    setShowModal(true);
  };

  // Handle view action
  const handleView = (teacher) => {
    setSelectedTeacher(teacher);
    setShowViewModal(true);
  };

  // Handle income action
  const handleIncome = async (teacher) => {
    try {
      setSelectedTeacher(teacher);
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.TEACHER_INCOME(teacher.teacherId)}`);
      const data = await response.json();
      
      if (response.ok) {
        setTeacherIncomeData(data);
        setPaidAmount(data.paidAmount?.toString() || '0');
        setShowIncomeModal(true);
      } else {
        alert('Error: ' + data.message);
      }
    } catch (error) {
      console.error('Error fetching teacher income:', error);
      alert('Error fetching teacher income');
    }
  };

  // Handle paid amount update
  const handlePaidAmountUpdate = async () => {
    if (!selectedTeacher || !paidAmount) return;
    
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.TEACHER_PAID_AMOUNT(selectedTeacher.teacherId)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paidAmount: parseFloat(paidAmount)
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setTeacherIncomeData(prev => ({
          ...prev,
          paidAmount: data.newPaidAmount,
          toBePaid: data.toBePaid
        }));
        setPaidAmount(''); // Clear the input after successful update
        alert(`Added Rs. ${data.addedAmount.toLocaleString()} to paid amount. New total: Rs. ${data.newPaidAmount.toLocaleString()}`);
      } else {
        const error = await response.json();
        alert('Error: ' + error.message);
      }
    } catch (error) {
      console.error('Error updating paid amount:', error);
      alert('Error updating paid amount');
    }
  };

  // Handle edit action
  const handleEdit = (teacher) => {
    setSelectedTeacher(teacher);
    setFormData({
      teacherName: teacher.teacherName,
      subject: teacher.subject
    });
    setModalMode('edit');
    setShowModal(true);
  };

  // Handle delete action
  const handleDelete = (teacher) => {
    setSelectedTeacher(teacher);
    setShowDeleteModal(true);
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!selectedTeacher) return;

    setLoading(true);
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.TEACHER_BY_ID(selectedTeacher.teacherId)}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        console.log('Teacher deleted successfully');
        setShowDeleteModal(false);
        setSelectedTeacher(null);
        fetchTeachers(currentPage); // Refresh the current page
      } else {
        const error = await response.json();
        alert('Error: ' + error.message);
      }
    } catch (error) {
      console.error('Error deleting teacher:', error);
      alert('Error deleting teacher');
    } finally {
      setLoading(false);
    }
  };

  // Handle page change
  const handlePageChange = (pageNumber) => {
    fetchTeachers(pageNumber);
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

      {/* Page Title with Add Teacher Button */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-0 page-title">Teachers</h2>
          <p className="text-muted mb-0">
            Showing {teachers.length} of {pagination.totalTeachers} teachers
          </p>
        </div>
        <Button
          variant="dark"
          onClick={handleAddTeacher}
          className="add-student-btn"
        >
          Add Teacher
        </Button>
      </div>

      {/* Desktop Table */}
      <div className="table-responsive d-none d-md-block">
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Teacher Name</th>
              <th>Teacher ID</th>
              <th>Subject</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {teachers.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center text-muted">
                  No teachers found. Add a teacher to get started.
                </td>
              </tr>
            ) : (
              teachers.map((teacher) => (
                <tr key={teacher.teacherId}>
                  <td className="student-name-cell">{teacher.teacherName}</td>
                  <td className="reg-no-cell">{teacher.teacherId}</td>
                  <td className="grade-cell">{teacher.subject}</td>
                  <td className="actions-cell">
                    <div className="btn-group">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-1"
                        onClick={() => handleView(teacher)}
                      >
                        View
                      </Button>
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        className="me-1"
                        onClick={() => handleEdit(teacher)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        className="me-1"
                        onClick={() => handleDelete(teacher)}
                      >
                        Delete
                      </Button>
                      <Button
                        variant="outline-success"
                        size="sm"
                        onClick={() => handleIncome(teacher)}
                      >
                        Income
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
        {teachers.length === 0 ? (
          <div className="text-center text-muted p-4">
            No teachers found. Add a teacher to get started.
          </div>
        ) : (
          <div className="mobile-student-list">
            {teachers.map((teacher) => (
              <div key={teacher.teacherId} className="mobile-student-card">
                <div className="student-info">
                  <h6 className="student-name mb-1">{teacher.teacherName}</h6>
                </div>
                <div className="student-actions">
                  <Button
                    variant="outline-primary"
                    size="sm"
                    className="me-2"
                    onClick={() => handleView(teacher)}
                  >
                    View
                  </Button>
                  <Button
                    variant="outline-success"
                    size="sm"
                    onClick={() => handleIncome(teacher)}
                  >
                    Income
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

      {/* Add/Edit Teacher Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{modalMode === 'add' ? 'Add New Teacher' : 'Edit Teacher'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Teacher Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="teacherName"
                    value={formData.teacherName}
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
                {loading ? (modalMode === 'add' ? 'Adding...' : 'Updating...') : (modalMode === 'add' ? 'Add Teacher' : 'Update Teacher')}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* View Teacher Modal */}
      <Modal show={showViewModal} onHide={() => setShowViewModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Teacher Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedTeacher && (
            <div className="student-details">
              <Row>
                <Col md={8}>
                  <Row>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Teacher Name:</strong>
                        <p className="mb-0">{selectedTeacher.teacherName}</p>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Teacher ID:</strong>
                        <p className="mb-0">{selectedTeacher.teacherId}</p>
                      </div>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Subject:</strong>
                        <p className="mb-0">{selectedTeacher.subject}</p>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="detail-item mb-3">
                        <strong>Created At:</strong>
                        <p className="mb-0">{new Date(selectedTeacher.createdAt).toLocaleString()}</p>
                      </div>
                    </Col>
                  </Row>

                  {selectedTeacher.updatedAt && (
                    <Row>
                      <Col md={12}>
                        <div className="detail-item mb-3">
                          <strong>Updated At:</strong>
                          <p className="mb-0">{new Date(selectedTeacher.updatedAt).toLocaleString()}</p>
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
            <strong>Are you sure you want to delete this teacher?</strong>
          </Alert>
          {selectedTeacher && (
            <div className="student-info">
              <p><strong>Teacher Name:</strong> {selectedTeacher.teacherName}</p>
              <p><strong>Teacher ID:</strong> {selectedTeacher.teacherId}</p>
              <p><strong>Subject:</strong> {selectedTeacher.subject}</p>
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
            {loading ? 'Deleting...' : 'Delete Teacher'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Teacher Income Modal */}
      <Modal show={showIncomeModal} onHide={() => setShowIncomeModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Teacher Income Report</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {teacherIncomeData && (
            <div>
              {/* <div className="mb-4">
                <h5>Teacher Information</h5>
                <p><strong>Name:</strong> {teacherIncomeData.teacherName}</p>
                <p><strong>Teacher ID:</strong> {teacherIncomeData.teacherId}</p>
                <p><strong>Subject:</strong> {teacherIncomeData.subject}</p>
              </div> */}

               <div className="mb-4">
                 <h5>Income Summary</h5>
                 <div className="row">
                   <div className="col-md-4">
                     <div className="card bg-light">
                       <div className="card-body text-center">
                         <h6 className="card-title">Total Income</h6>
                         <h4 className="text-success">Rs. {teacherIncomeData.totalIncome?.toLocaleString() || '0'}</h4>
                       </div>
                     </div>
                   </div>
                   <div className="col-md-4">
                     <div className="card bg-light">
                       <div className="card-body text-center">
                         <h6 className="card-title">Paid Amount</h6>
                         <h4 className="text-info">Rs. {teacherIncomeData.paidAmount?.toLocaleString() || '0'}</h4>
                       </div>
                     </div>
                   </div>
                   <div className="col-md-4">
                     <div className="card bg-light">
                       <div className="card-body text-center">
                         <h6 className="card-title">To be Paid</h6>
                         <h4 className="text-warning">Rs. {teacherIncomeData.toBePaid?.toLocaleString() || '0'}</h4>
                       </div>
                     </div>
                   </div>
                 </div>
               </div>

               <div className="mb-4">
                 <h5>Add Paid Amount</h5>
                 <div className="row">
                   <div className="col-md-8">
                     <div className="input-group">
                       <span className="input-group-text">Rs.</span>
                       <input
                         type="number"
                         className="form-control"
                         value={paidAmount}
                         onChange={(e) => setPaidAmount(e.target.value)}
                         placeholder="Enter amount to add to paid amount"
                         min="0"
                         step="0.01"
                       />
                     </div>
                   </div>
                   <div className="col-md-4">
                     <button
                       className="btn btn-primary w-100"
                       onClick={handlePaidAmountUpdate}
                       disabled={!paidAmount || parseFloat(paidAmount) <= 0}
                     >
                       Add Paid Amount
                     </button>
                   </div>
                 </div>
               </div>

              {teacherIncomeData.courses && teacherIncomeData.courses.length > 0 && (
                <div>
                  <h5>Course-wise Income</h5>

                  {/* Desktop Table View */}
                  <div className="d-none d-md-block">
                    <div className="table-responsive">
                      <table className="table table-striped">
                        <thead>
                          <tr>
                            <th>Course Name</th>
                            <th>Subject</th>
                            <th>Grade</th>
                            <th>Quota (%)</th>
                            <th>Students Enrolled</th>
                            <th>Monthly Fee</th>
                            <th>Course Income</th>
                          </tr>
                        </thead>
                        <tbody>
                          {teacherIncomeData.courses.map((course) => (
                            <tr key={course.courseId}>
                              <td>{course.courseName}</td>
                              <td>{course.subject}</td>
                              <td>{course.grade}</td>
                              <td>{course.quotaPercentage}%</td>
                              <td>{course.enrolledStudents}</td>
                              <td>Rs. {course.monthlyFee?.toLocaleString()}</td>
                              <td className="text-success">
                                <strong>Rs. {course.courseIncome?.toLocaleString()}</strong>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Mobile Card View */}
                  <div className="d-md-none">
                    {teacherIncomeData.courses.map((course) => (
                      <div key={course.courseId} className="card mb-3">
                        <div className="card-body">
                          <div className="d-flex justify-content-between align-items-center">
                            <div className="flex-grow-1">
                              <h6 className="card-title mb-1">{course.courseName}</h6>
                            </div>
                            <div className="text-end">
                              <h5 className="text-success mb-0">
                                <strong>Rs. {course.courseIncome?.toLocaleString()}</strong>
                              </h5>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(!teacherIncomeData.courses || teacherIncomeData.courses.length === 0) && (
                <div className="text-center text-muted py-4">
                  <p>No courses found for this teacher.</p>
                </div>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-secondary"
            onClick={() => setShowIncomeModal(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Teachers;
