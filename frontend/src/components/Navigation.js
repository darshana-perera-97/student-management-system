import React from 'react';
import { Navbar } from 'react-bootstrap';

const Navigation = () => {
    return (
        <Navbar bg="dark" variant="dark" className="mb-0 ">
            <div className='container'>
                <Navbar.Brand className="ms-3 container">
                    Student Management System
                </Navbar.Brand>
            </div>
        </Navbar>
    );
};

export default Navigation;
