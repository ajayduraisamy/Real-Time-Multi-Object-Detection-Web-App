import React, { useEffect, useState } from 'react';
import { Card, Col, Container, Row, Badge } from 'react-bootstrap';
import axios from '../services/api';

interface DetectionLog {
  id: number;
  user_id: number;
  email: string;
  object_name: string;
  image_path: string;
  detected_at: string;
}

const MyDetection: React.FC = () => {
  const [logs, setLogs] = useState<DetectionLog[]>([]);

  const fetchLogs = async () => {
    try {
      const response = await axios.get('/logs');
      setLogs(response.data.logs);
    } catch (err) {
      console.error("Error fetching logs:", err);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 10000); 
    return () => clearInterval(interval);
  }, []);

  return (
    <Container className="mt-5">
      <h2 className="mb-4 text-center text-primary">Detection Logs</h2>
      <Row>
        {logs.map((log) => (
          <Col md={4} key={log.id} className="mb-4">
            <Card className="shadow-lg border-0 h-100 hover-scale">
              <div className="card-img-wrapper overflow-hidden">
                <Card.Img 
                  variant="top" 
                  src={`http://localhost:5000/${log.image_path}`} 
                  alt={log.object_name} 
                  className="card-img-top"
                  style={{ height: '250px', objectFit: 'cover', transition: 'transform 0.3s' }}
                />
              </div>
              <Card.Body className="d-flex flex-column">
                <Card.Title className="fw-bold text-center">{log.object_name}</Card.Title>
                <Card.Text className="text-muted mb-2">
                  <Badge bg="info" className="me-2">{new Date(log.detected_at).toLocaleDateString()}</Badge>
                  <Badge bg="secondary">{new Date(log.detected_at).toLocaleTimeString()}</Badge>
                </Card.Text>
                <div className="mt-auto text-end">
                  <small className="text-muted">ID: {log.id}</small>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Extra styles for hover effect */}
      <style>{`
        .hover-scale:hover img {
          transform: scale(1.05);
        }
        .card-img-wrapper {
          border-top-left-radius: 0.5rem;
          border-top-right-radius: 0.5rem;
        }
      `}</style>
    </Container>
  );
};

export default MyDetection;
