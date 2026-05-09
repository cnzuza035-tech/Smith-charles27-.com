import React, { useState, useEffect } from 'react';
import { Navbar, Nav, Container, Button, Dropdown } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRobot, faSignOutAlt, faUser } from '@fortawesome/free-solid-svg-icons';

const Header = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    setIsAuthenticated(!!token);

    // In a real app, you'd fetch user profile here
    if (token) {
      setUser({ username: 'Demo User' });
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    setIsAuthenticated(false);
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <Navbar bg="light" expand="lg" className="shadow-sm">
      <Container fluid>
        <LinkContainer to="/">
          <Navbar.Brand>
            <FontAwesomeIcon icon={faRobot} className="me-2" />
            Social Bot Dashboard
          </Navbar.Brand>
        </LinkContainer>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav">
          {isAuthenticated ? (
            <>
              <Nav className="me-auto">
                <LinkContainer to="/">
                  <Nav.Link>Dashboard</Nav.Link>
                </LinkContainer>
                <LinkContainer to="/accounts">
                  <Nav.Link>Accounts</Nav.Link>
                </LinkContainer>
                <LinkContainer to="/bots">
                  <Nav.Link>Bots</Nav.Link>
                </LinkContainer>
                <LinkContainer to="/analytics">
                  <Nav.Link>Analytics</Nav.Link>
                </LinkContainer>
              </Nav>

              <Nav>
                <Dropdown align="end">
                  <Dropdown.Toggle variant="outline-secondary" id="dropdown-basic">
                    <FontAwesomeIcon icon={faUser} className="me-2" />
                    {user?.username || 'User'}
                  </Dropdown.Toggle>

                  <Dropdown.Menu>
                    <Dropdown.Item onClick={handleLogout}>
                      <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                      Logout
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              </Nav>
            </>
          ) : (
            <Nav className="ms-auto">
              <Button variant="primary" href="/login">
                Login
              </Button>
            </Nav>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;