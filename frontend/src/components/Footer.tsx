import React, { useState } from 'react';
import { Container, Row, Col } from 'react-bootstrap';

const Footer: React.FC = () => {
  const [isHovered, setIsHovered] = useState(false);

  const styles = {
    footer: {
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      color: '#fff',
      padding: '2.5rem 0 1.5rem',
      letterSpacing: '0.5px',
      boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.25), 0 0 15px rgba(66, 139, 202, 0.2)',
      borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      transition: 'all 0.4s ease',
      position: 'relative' as const,
      overflow: 'hidden' as const,
      fontFamily: 'Poppins, sans-serif'
    },
    footerHover: {
      boxShadow: '0 -6px 25px rgba(0, 0, 0, 0.35), 0 0 20px rgba(76, 201, 240, 0.3)',
      transform: 'translateY(-5px)'
    },
    wave: {
      position: 'absolute' as const,
      top: '-10px',
      left: 0,
      width: '100%',
      height: '10px',
      background: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 120' preserveAspectRatio='none'%3E%3Cpath d='M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z' fill='%231a1a2e'%3E%3C/path%3E%3C/svg%3E")`,
      backgroundSize: '1200px 10px'
    },
    copyright: {
      color: 'white',
      fontSize: '0.9rem',
      margin: 0,
      padding: '1.5rem 0 0',
      borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      textDecoration: 'none',
      lineHeight: 1.3,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: '0.5rem'
    },
    badge: {
      background: 'linear-gradient(135deg, rgba(76, 201, 240, 0.2), rgba(67, 97, 238, 0.2))',
      color: '#4cc9f0',
      padding: '3px 12px',
      borderRadius: '20px',
      fontSize: '0.8rem',
      fontWeight: 600,
      display: 'inline-block',
      textDecoration: 'none',
      lineHeight: 1
    }
  };

  return (
    <footer
      style={{ ...styles.footer, ...(isHovered ? styles.footerHover : {}) }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={styles.wave}></div>
      <Container>
        <Row className="justify-content-center">
          <Col md={8} className="text-center">
            <div style={styles.copyright} >
              &copy; {new Date().getFullYear()} Multiple Object Detection.
              <span style={styles.badge}>All rights reserved</span>
            </div>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
