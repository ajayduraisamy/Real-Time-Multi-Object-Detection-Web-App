import React from 'react';
import { Container, Nav, Navbar, NavDropdown } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import './Header.css'; // We'll use a separate CSS for hover effects

interface HeaderProps {
  isLoggedIn: boolean;
  username?: string;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ isLoggedIn, username, onLogout }) => {
  return (
   <Navbar expand="lg" className="custom-navbar shadow-sm py-3 fixed-top">

      <Container fluid>
        {/* Brand on the left */}
        <Navbar.Brand as={Link} to="/" className="brand fw-bold fs-3 text-gradient">
          Multiple Object Detection
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="navbar-nav" />

        {/* All nav links on the right */}
        <Navbar.Collapse id="navbar-nav" className="justify-content-end">
          <Nav className="align-items-center">
            <Nav.Link as={Link} to="/" className="nav-link-custom">
              Home
            </Nav.Link>

            {isLoggedIn && (
              <>
                <Nav.Link as={Link} to="/detection" className="nav-link-custom">
                  Detection
                </Nav.Link>
                <Nav.Link as={Link} to="/my-detection" className="nav-link-custom">
                  My Detection
                </Nav.Link>
              </>
            )}

            {isLoggedIn ? (
              <NavDropdown
                title={<span className="fw-bold">{username}</span>}
                id="user-dropdown"
                align="end"
                className="nav-dropdown-custom"
              >
                <NavDropdown.Item as={Link} to="/profile">
    Profile
  </NavDropdown.Item>

                <NavDropdown.Item onClick={onLogout}>Logout</NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Nav.Link as={Link} to="/login" className="nav-link-custom">
                  Login
                </Nav.Link>
                <Nav.Link as={Link} to="/register" className="nav-link-custom">
                  Register
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
