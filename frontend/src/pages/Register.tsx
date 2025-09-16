import React, { useState } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import axios from '../services/api';

const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [number, setNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [fieldHover, setFieldHover] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);
    try {
      const res = await axios.post('/register', { name, email, number, password });
      if (res.data.success) {
        setSuccess(res.data.message || 'Registration successful! Redirecting...');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setError(res.data.message || 'Registration failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const inputFields = [
    { id: 'name', label: 'Full Name', icon: 'person', type: 'text', value: name, setValue: setName },
    { id: 'email', label: 'Email Address', icon: 'envelope', type: 'email', value: email, setValue: setEmail },
    { id: 'number', label: 'Phone Number', icon: 'phone', type: 'text', value: number, setValue: setNumber },
    { id: 'password', label: 'Password', icon: 'lock', type: 'password', value: password, setValue: setPassword },
  ];

  const styles = {
    container: {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center', // Center horizontally
      padding: '2rem',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
    },
    card: {
      border: 'none',
      borderRadius: '20px',
      boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
      overflow: 'hidden',
      maxWidth: '450px',
      width: '100%'
    },
    cardHeader: {
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      color: 'white',
      textAlign: 'center' as const,
      padding: '2rem',
      borderBottom: 'none'
    },
    cardBody: { padding: '2rem' },
    formGroup: { marginBottom: '1.5rem', position: 'relative' as const },
    icon: {
      position: 'absolute' as const,
      left: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#94a3b8',
      transition: 'all 0.3s ease'
    },
    iconHover: { color: '#4cc9f0' },
    input: {
      padding: '0.75rem 1rem 0.75rem 2.5rem',
      borderRadius: '10px',
      border: '2px solid #e2e8f0',
      width: '100%',
      transition: 'all 0.3s ease'
    },
    inputHover: { borderColor: '#4cc9f0', boxShadow: '0 0 0 3px rgba(76,201,240,0.2)' },
    button: {
      background: 'linear-gradient(135deg, #4cc9f0 0%, #4361ee 100%)',
      border: 'none',
      borderRadius: '10px',
      padding: '0.75rem',
      fontWeight: 600,
      fontSize: '1.1rem',
      transition: 'all 0.3s ease'
    },
    buttonHover: { transform: 'translateY(-2px)', boxShadow: '0 7px 14px rgba(67,97,238,0.4)' },
    buttonLoading: { opacity: 0.8, pointerEvents: 'none' as const },
    link: { color: '#4361ee', textDecoration: 'none' as const, fontWeight: 600, transition: 'all 0.3s ease' },
    linkHover: { color: '#4cc9f0' },
    spinner: {
      width: '20px',
      height: '20px',
      border: '3px solid rgba(255, 255, 255, 0.3)',
      borderRadius: '50%',
      borderTopColor: 'white',
      animation: 'spin 1s linear infinite',
      marginRight: '0.5rem'
    }
  };

  return (
    <div style={styles.container}>
      <Card style={styles.card}>
        <Card.Header style={styles.cardHeader}>
          <h2>Create Account</h2>
          <p>Join us to unlock powerful object detection features</p>
        </Card.Header>
        <Card.Body style={styles.cardBody}>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <Form onSubmit={handleRegister}>
            {inputFields.map(field => (
              <Form.Group style={styles.formGroup} key={field.id} controlId={`form${field.id}`}>
                <i 
                  className={`bi bi-${field.icon}`} 
                  style={{ ...styles.icon, ...(fieldHover === field.id ? styles.iconHover : {}) }}
                ></i>
                <Form.Control
                  type={field.type}
                  placeholder={field.label}
                  value={field.value}
                  onChange={e => field.setValue(e.target.value)}
                  onFocus={() => setFieldHover(field.id)}
                  onBlur={() => setFieldHover(null)}
                  onMouseEnter={() => setFieldHover(field.id)}
                  onMouseLeave={() => setFieldHover(null)}
                  style={{
                    ...styles.input,
                    ...(fieldHover === field.id ? styles.inputHover : {}),
                  }}
                  required
                />
              </Form.Group>
            ))}

            <Button
              type="submit"
              className="w-100 mb-3"
              style={{
                ...styles.button,
                ...(fieldHover === 'button' ? styles.buttonHover : {}),
                ...(isLoading ? styles.buttonLoading : {})
              }}
              onMouseEnter={() => setFieldHover('button')}
              onMouseLeave={() => setFieldHover(null)}
              disabled={isLoading}
            >
              {isLoading ? <span style={styles.spinner}></span> : 'Register Now'}
            </Button>

            <div className="text-center">
              <small>
                Already have an account?{' '}
                <Link
                  to="/login"
                  style={{
                    ...styles.link,
                    ...(fieldHover === 'loginLink' ? styles.linkHover : {})
                  }}
                  onMouseEnter={() => setFieldHover('loginLink')}
                  onMouseLeave={() => setFieldHover(null)}
                >
                  Sign In
                </Link>
              </small>
            </div>
          </Form>
        </Card.Body>
      </Card>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Register;
