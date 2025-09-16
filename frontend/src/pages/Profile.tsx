import React, { useEffect, useState } from 'react';
import { Container, Card, Alert } from 'react-bootstrap';
import axios from '../services/api';
import './Profile.css'; 

interface User {
  name: string;
  email: string;
  number?: string;
}

const Profile: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('/profile', { withCredentials: true });
      setUser(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error fetching profile');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <Container className="py-5 profile-container">
        <div className="text-center">
          <div className="profile-loader">
            <div className="loader-spinner"></div>
            <p className="mt-3 text-muted">Loading your profile...</p>
          </div>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-5 profile-container">
        <Alert variant="danger" className="premium-alert">
          <div className="alert-icon">⚠️</div>
          <div className="alert-content">
            <h5>Oops! Something went wrong</h5>
            <p className="mb-0">{error}</p>
          </div>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-5 profile-container">
      <div className="profile-header text-center mb-5">
        <div className="profile-avatar">
          {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
        </div>
        <h2 className="profile-title">My Profile</h2>
        <p className="text-muted">Manage your personal information</p>
      </div>

      <Card className="premium-profile-card">
        <div className="card-decoration"></div>
        <Card.Body className="p-4">
          <div className="profile-info-item">
            <div className="info-icon">👤</div>
            <div className="info-content">
              <label>Full Name</label>
              <p>{user?.name || 'Not provided'}</p>
            </div>
          </div>
          
          <div className="profile-info-item">
            <div className="info-icon">📧</div>
            <div className="info-content">
              <label>Email Address</label>
              <p>{user?.email || 'Not provided'}</p>
            </div>
          </div>
          
          <div className="profile-info-item">
            <div className="info-icon">📱</div>
            <div className="info-content">
              <label>Phone Number</label>
              <p>{user?.number || 'Not provided'}</p>
            </div>
          </div>
        </Card.Body>
      </Card>

      
    </Container>
  );
};

export default Profile;