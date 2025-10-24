import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Card, Table, Alert, Row, Col, Modal, Badge } from 'react-bootstrap';
import config from '../config/api';

const Payments = () => {
  const navigate = useNavigate();
  const [studentId, setStudentId] = useState('');
  const [student, setStudent] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [paymentData, setPaymentData] = useState({
    amount: '',
    paymentMethod: 'cash',
    notes: ''
  });
  const [studentPayments, setStudentPayments] = useState([]);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [coursePaymentStatus, setCoursePaymentStatus] = useState([]);

  const handleBackClick = () => {
    navigate('/');
  };

  // Fetch student data by ID
  const fetchStudentData = async (id) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.STUDENT_BY_ID(id)}`);
      if (response.ok) {
        const data = await response.json();
        setStudent(data.student);
        
        // Fetch courses data to get course details
        const coursesResponse = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.COURSES}`);
        if (coursesResponse.ok) {
          const coursesData = await coursesResponse.json();
          const enrolledCourses = coursesData.courses.filter(course => 
            data.student.courses && data.student.courses.includes(course.courseId)
          );
          setCourses(enrolledCourses);
        }
        
        // Fetch student payments
        const paymentsResponse = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.PAYMENTS_BY_STUDENT(id)}`);
        if (paymentsResponse.ok) {
          const paymentsData = await paymentsResponse.json();
          setStudentPayments(paymentsData.payments || []);
        }
        
        // Fetch payment status for current month
        const statusResponse = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.PAYMENT_STATUS(id)}`);
        if (statusResponse.ok) {
          const statusData = await statusResponse.json();
          setCoursePaymentStatus(statusData.coursePaymentStatus || []);
        }
      } else {
        setError('Student not found. Please check the Student ID.');
        setStudent(null);
        setCourses([]);
        setStudentPayments([]);
        setCoursePaymentStatus([]);
      }
    } catch (error) {
      console.error('Error fetching student:', error);
      setError('Error fetching student data. Please try again.');
      setStudent(null);
      setCourses([]);
      setStudentPayments([]);
      setCoursePaymentStatus([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle manual student ID lookup
  const handleStudentLookup = (e) => {
    e.preventDefault();
    if (studentId.trim()) {
      fetchStudentData(studentId.trim());
    }
  };

  // Handle QR code scan (simulated)
  const handleQRScan = () => {
    // Simulate QR code scanning - in a real app, this would integrate with a QR scanner
    const simulatedQRData = prompt('Enter Student ID from QR Code (simulated):');
    if (simulatedQRData && simulatedQRData.trim()) {
      setStudentId(simulatedQRData.trim());
      fetchStudentData(simulatedQRData.trim());
    }
  };

  // Calculate total monthly fee
  const calculateTotalMonthlyFee = () => {
    return courses.reduce((total, course) => total + (course.monthlyFee || 0), 0);
  };

  // Handle payment form submission
  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setPaymentLoading(true);
    
    try {
      const response = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.PAYMENTS}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId: student.userId,
          courseId: selectedCourse.courseId,
          amount: paymentData.amount,
          paymentMethod: paymentData.paymentMethod,
          notes: paymentData.notes
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        alert(`Payment of Rs. ${paymentData.amount} recorded successfully for ${student.studentName}`);
        
        // Refresh student payments
        const paymentsResponse = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.PAYMENTS_BY_STUDENT(student.userId)}`);
        if (paymentsResponse.ok) {
          const paymentsData = await paymentsResponse.json();
          setStudentPayments(paymentsData.payments || []);
        }
        
        // Refresh payment status
        const statusResponse = await fetch(`${config.API_BASE_URL}${config.ENDPOINTS.PAYMENT_STATUS(student.userId)}`);
        if (statusResponse.ok) {
          const statusData = await statusResponse.json();
          setCoursePaymentStatus(statusData.coursePaymentStatus || []);
        }
        
        setShowPaymentModal(false);
        setPaymentData({ amount: '', paymentMethod: 'cash', notes: '' });
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.message}`);
      }
    } catch (error) {
      console.error('Error recording payment:', error);
      alert('Error recording payment. Please try again.');
    } finally {
      setPaymentLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setStudentId('');
    setStudent(null);
    setCourses([]);
    setStudentPayments([]);
    setCoursePaymentStatus([]);
    setError('');
  };

  return (
    <div className="container p-4 page-container">
      <button 
        className="back-button mb-3"
        onClick={handleBackClick}
      >
        Back to Dashboard
      </button>
      
      <h2 className="mb-3 page-title">Payments</h2>

      {/* Student Lookup Section */}
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Student Lookup</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={8}>
              <Form onSubmit={handleStudentLookup}>
                <Form.Group className="mb-3">
                  <Form.Label>Student ID</Form.Label>
                  <Form.Control
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="Enter Student ID (e.g., 0001)"
                    required
                  />
                </Form.Group>
                <Button 
                  type="submit" 
                  variant="primary" 
                  disabled={loading}
                  className="me-2"
                >
                  {loading ? 'Loading...' : 'Lookup Student'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline-info"
                  onClick={handleQRScan}
                  disabled={loading}
                >
                  Scan QR Code
                </Button>
              </Form>
            </Col>
            <Col md={4} className="text-end">
              <Button 
                variant="outline-secondary" 
                onClick={resetForm}
                disabled={loading}
              >
                Clear
              </Button>
            </Col>
          </Row>
          
          {error && (
            <Alert variant="danger" className="mt-3">
              {error}
            </Alert>
          )}
        </Card.Body>
      </Card>

      {/* Student Information */}
      {student && (
        <Card className="mb-4">
          <Card.Header>
            <h5 className="mb-0">Student Information</h5>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={6}>
                <div className="detail-item mb-3">
                  <strong>Student Name:</strong>
                  <p className="mb-0">{student.studentName}</p>
                </div>
                <div className="detail-item mb-3">
                  <strong>Student ID:</strong>
                  <p className="mb-0">{student.userId}</p>
                </div>
                <div className="detail-item mb-3">
                  <strong>School:</strong>
                  <p className="mb-0">{student.school}</p>
                </div>
              </Col>
              <Col md={6}>
                <div className="detail-item mb-3">
                  <strong>Grade:</strong>
                  <p className="mb-0">{student.grade}</p>
                </div>
                <div className="detail-item mb-3">
                  <strong>Contact Number:</strong>
                  <p className="mb-0">{student.contactNumber}</p>
                </div>
                <div className="detail-item mb-3">
                  <strong>WhatsApp Number:</strong>
                  <p className="mb-0">{student.whatsappNumber}</p>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      {/* Enrolled Courses and Payment Information */}
      {student && coursePaymentStatus.length > 0 && (
        <Card className="mb-4">
          <Card.Header>
            <h5 className="mb-0">Enrolled Courses & Payment Information</h5>
          </Card.Header>
          <Card.Body>
            {/* Desktop Table View */}
            <div className="d-none d-md-block">
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>Course Name</th>
                    <th>Subject</th>
                    <th>Grade</th>
                    <th>Teacher</th>
                    <th>Monthly Fee</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {coursePaymentStatus.map((courseStatus) => (
                    <tr key={courseStatus.courseId}>
                      <td>{courseStatus.courseName}</td>
                      <td>{courseStatus.subject}</td>
                      <td>{courseStatus.grade}</td>
                      <td>{courseStatus.teacherName}</td>
                      <td>Rs. {courseStatus.monthlyFee?.toLocaleString() || '0'}</td>
                      <td>
                        {courseStatus.isPaid ? (
                          <Badge bg="success">Paid</Badge>
                        ) : (
                          <Badge bg="warning">
                            {courseStatus.totalPaid > 0 ? `Partial (Rs. ${courseStatus.totalPaid.toLocaleString()})` : 'Unpaid'}
                          </Badge>
                        )}
                      </td>
                      <td>
                        {courseStatus.isPaid ? (
                          <Button 
                            variant="outline-success" 
                            size="sm"
                            disabled
                          >
                            ✓ Paid
                          </Button>
                        ) : (
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => {
                              setSelectedCourse(courseStatus);
                              setPaymentData({
                                amount: courseStatus.remainingAmount?.toString() || courseStatus.monthlyFee?.toString() || '0',
                                paymentMethod: 'cash',
                                notes: ''
                              });
                              setShowPaymentModal(true);
                            }}
                          >
                            {courseStatus.totalPaid > 0 ? 'Pay Remaining' : 'Pay Now'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>

            {/* Mobile Card View */}
            <div className="d-md-none">
              {coursePaymentStatus.map((courseStatus) => (
                <Card key={courseStatus.courseId} className="mb-3">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="flex-grow-1">
                        <h6 className="mb-1">{courseStatus.courseName}</h6>
                        <div className="mb-2">
                          {courseStatus.isPaid ? (
                            <Badge bg="success">Paid</Badge>
                          ) : (
                            <Badge bg="warning">
                              {courseStatus.totalPaid > 0 ? `Partial (Rs. ${courseStatus.totalPaid.toLocaleString()})` : 'Unpaid'}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div>
                        {courseStatus.isPaid ? (
                          <Button 
                            variant="outline-success" 
                            size="sm"
                            disabled
                          >
                            ✓ Paid
                          </Button>
                        ) : (
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => {
                              setSelectedCourse(courseStatus);
                              setPaymentData({
                                amount: courseStatus.remainingAmount?.toString() || courseStatus.monthlyFee?.toString() || '0',
                                paymentMethod: 'cash',
                                notes: ''
                              });
                              setShowPaymentModal(true);
                            }}
                          >
                            {courseStatus.totalPaid > 0 ? 'Pay Remaining' : 'Pay Now'}
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>
            
            <div className="mt-3 p-3 bg-light rounded">
              <h6>Payment Summary:</h6>
              <p className="mb-1">
                <strong>Total Monthly Fee:</strong> Rs. {coursePaymentStatus.reduce((total, course) => total + (course.monthlyFee || 0), 0).toLocaleString()}
              </p>
              <p className="mb-1">
                <strong>Total Paid This Month:</strong> Rs. {coursePaymentStatus.reduce((total, course) => total + (course.totalPaid || 0), 0).toLocaleString()}
              </p>
              <p className="mb-1">
                <strong>Remaining Amount:</strong> Rs. {coursePaymentStatus.reduce((total, course) => total + (course.remainingAmount || 0), 0).toLocaleString()}
              </p>
              <p className="mb-1">
                <strong>Number of Courses:</strong> {coursePaymentStatus.length}
              </p>
              <p className="mb-0">
                <strong>Paid Courses:</strong> {coursePaymentStatus.filter(course => course.isPaid).length} / {coursePaymentStatus.length}
              </p>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Payment History */}
      {student && studentPayments.length > 0 && (
        <Card className="mb-4">
          <Card.Header>
            <h5 className="mb-0">Payment History</h5>
          </Card.Header>
          <Card.Body>
            {/* Desktop Table View */}
            <div className="d-none d-md-block">
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Course</th>
                    <th>Subject</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Date</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {studentPayments.map((payment) => (
                    <tr key={payment.paymentId}>
                      <td>{payment.paymentId}</td>
                      <td>{payment.courseName}</td>
                      <td>{payment.subject}</td>
                      <td>Rs. {payment.amount.toLocaleString()}</td>
                      <td>
                        <Badge bg={payment.paymentMethod === 'cash' ? 'success' : 
                                  payment.paymentMethod === 'bank_transfer' ? 'primary' :
                                  payment.paymentMethod === 'card' ? 'info' : 'warning'}>
                          {payment.paymentMethod.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </td>
                      <td>{new Date(payment.createdAt).toLocaleDateString()}</td>
                      <td>{payment.notes || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>

            {/* Mobile Card View */}
            <div className="d-md-none">
              {studentPayments.map((payment) => (
                <Card key={payment.paymentId} className="mb-3">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="flex-grow-1">
                        <h6 className="mb-1">{payment.courseName}</h6>
                        <div className="mb-2">
                          <Badge bg={payment.paymentMethod === 'cash' ? 'success' : 
                                    payment.paymentMethod === 'bank_transfer' ? 'primary' :
                                    payment.paymentMethod === 'card' ? 'info' : 'warning'}>
                            {payment.paymentMethod.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </div>
                        <small className="text-muted">
                          Rs. {payment.amount.toLocaleString()} • {new Date(payment.createdAt).toLocaleDateString()}
                        </small>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>
            
            <div className="mt-3 p-3 bg-light rounded">
              <h6>Payment Summary:</h6>
              <p className="mb-1">
                <strong>Total Payments Made:</strong> Rs. {studentPayments.reduce((total, payment) => total + payment.amount, 0).toLocaleString()}
              </p>
              <p className="mb-1">
                <strong>Number of Payments:</strong> {studentPayments.length}
              </p>
              <p className="mb-0">
                <strong>Average Payment:</strong> Rs. {studentPayments.length > 0 ? Math.round(studentPayments.reduce((total, payment) => total + payment.amount, 0) / studentPayments.length).toLocaleString() : '0'}
              </p>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* No Payment History Message */}
      {student && studentPayments.length === 0 && coursePaymentStatus.length > 0 && (
        <Card className="mb-4">
          <Card.Body>
            <div className="text-center text-muted p-4">
              <h5>No Payment History</h5>
              <p>This student has not made any payments yet.</p>
              <p>Use the "Pay Now" buttons above to record payments.</p>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* No Courses Message */}
      {student && coursePaymentStatus.length === 0 && (
        <Card className="mb-4">
          <Card.Body>
            <div className="text-center text-muted p-4">
              <h5>No Courses Enrolled</h5>
              <p>This student is not enrolled in any courses yet.</p>
              <p>Please enroll the student in courses through the Students page first.</p>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Payment Modal */}
      <Modal show={showPaymentModal} onHide={() => setShowPaymentModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Record Payment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedCourse && (
            <div className="mb-3">
              <h6>Course Details:</h6>
              <p className="mb-1">
                <strong>Course:</strong> {selectedCourse.courseName} | 
                <strong> Subject:</strong> {selectedCourse.subject} | 
                <strong> Grade:</strong> {selectedCourse.grade}
              </p>
              <p className="mb-1">
                <strong>Teacher:</strong> {selectedCourse.teacherName}
              </p>
              <p className="mb-0">
                <strong>Monthly Fee:</strong> Rs. {selectedCourse.monthlyFee?.toLocaleString()}
              </p>
            </div>
          )}
          
          <Form onSubmit={handlePaymentSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Payment Amount (LKR) *</Form.Label>
              <Form.Control
                type="number"
                value={paymentData.amount}
                onChange={(e) => setPaymentData({...paymentData, amount: e.target.value})}
                required
                min="0"
                step="0.01"
                placeholder="Enter payment amount"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Payment Method *</Form.Label>
              <Form.Select
                value={paymentData.paymentMethod}
                onChange={(e) => setPaymentData({...paymentData, paymentMethod: e.target.value})}
                required
              >
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="card">Card Payment</option>
                <option value="cheque">Cheque</option>
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Notes</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={paymentData.notes}
                onChange={(e) => setPaymentData({...paymentData, notes: e.target.value})}
                placeholder="Additional notes (optional)"
              />
            </Form.Group>
            
            <div className="d-flex justify-content-end">
              <Button variant="outline-secondary" className="me-2" onClick={() => setShowPaymentModal(false)} disabled={paymentLoading}>
                Cancel
              </Button>
              <Button variant="success" type="submit" disabled={paymentLoading}>
                {paymentLoading ? 'Recording...' : 'Record Payment'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Payments;
