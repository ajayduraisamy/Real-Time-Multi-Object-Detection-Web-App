import React, { useEffect, useState } from 'react';
import { Card, Col, Container, Row } from 'react-bootstrap';
import axios from '../services/api';

const YOLO_CLASSES = [
  "Person", "Bicycle", "Car", "Motorbike", "Aeroplane", "Bus", "Train",
  "Truck", "Boat", "Traffic Light", "Fire Hydrant", "Stop Sign", "Parking Meter",
  "Bench", "Bird", "Cat", "Dog", "Horse", "Sheep", "Cow", "Elephant", "Bear",
  "Zebra", "Giraffe", "Backpack", "Umbrella", "Handbag", "Suitcase"
];

const PREMIUM_COLORS = [
  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  "linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)",
  "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)",
  "linear-gradient(135deg, #fad961 0%, #f76b1c 100%)",
  "linear-gradient(135deg, #5ee7df 0%, #b490ca 100%)",
  "linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)",
  "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)",
  "linear-gradient(135deg, #f6d365 0%, #fda085 100%)",
  "linear-gradient(135deg, #fccb90 0%, #d57eeb 100%)",
  "linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)",
  "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
  "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
  "linear-gradient(135deg, #30cfd0 0%, #330867 100%)",
  "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
  "linear-gradient(135deg, #5ffbf1 0%, #d9afd9 100%)",
  "linear-gradient(135deg, #fddb92 0%, #d1fdff 100%)",
  "linear-gradient(135deg, #a6c0fe 0%, #f68084 100%)",
  "linear-gradient(135deg, #c471f5 0%, #fa71cd 100%)",
  "linear-gradient(135deg, #f83600 0%, #f9d423 100%)",
  "linear-gradient(135deg, #cd9cf2 0%, #f6f3ff 100%)",
  "linear-gradient(135deg, #e6dee9 0%, rgb(159, 238, 251) 100%)",
  "linear-gradient(135deg, #abecd6 0%, #fbed96 100%)",
  "linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)",
  "linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)",
  "linear-gradient(135deg, #a3bded 0%, #6991c7 100%)",
  "linear-gradient(135deg, #efb275ff 0%, #d4e0e2 100%)"
];

const Home: React.FC = () => {
  const [status, setStatus] = useState<string>('');
  const [refreshKey] = useState<number>(0); 

  useEffect(() => {
  const refreshed = sessionStorage.getItem('homeRefreshed');
  if (refreshed) {
    sessionStorage.removeItem('homeRefreshed'); 
    window.location.reload(); 
  }
}, []);



  useEffect(() => {
    axios.get('/')
      .then(res => setStatus(res.data.message))
      .catch(_ => setStatus('API not reachable'));
  }, [refreshKey]);

  return (
    <Container className="py-5">
      <div className="text-center mb-5">
        <h1 className="display-4 fw-bold mb-3 text-gradient-primary">Object Detection System</h1>
        <p className="fs-5 text-muted">Advanced AI-powered object recognition technology</p>
        <p className="fs-5">
          Status: <strong className={status === 'API not reachable' ? 'text-danger' : 'text-success'}>{status}</strong>
        </p>
      </div>

      <h3 className="mb-4 text-center display-6 fw-semibold">Objects We Can Detect</h3>
      <Row xs={1} sm={2} md={3} lg={4} className="g-4">
        {YOLO_CLASSES.map((obj, idx) => (
          <Col key={idx}>
            <Card
              className="text-center border-0 overflow-hidden premium-card"
              style={{
                background: PREMIUM_COLORS[idx],
                color: 'white',
                borderRadius: '16px',
                minHeight: '120px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onMouseEnter={e => {
                const card = e.currentTarget;
                card.style.transform = 'translateY(-10px) scale(1.03)';
                card.style.boxShadow = '0 15px 35px rgba(0,0,0,0.2)';
              }}
              onMouseLeave={e => {
                const card = e.currentTarget;
                card.style.transform = 'translateY(0) scale(1)';
                card.style.boxShadow = '0 5px 15px rgba(0,0,0,0.1)';
              }}
            >
              <Card.Body className="p-4">
                <div className="position-absolute top-0 end-0 m-3 opacity-75">
                  <small className="fw-bold">#{idx + 1}</small>
                </div>
                <Card.Title className="fw-bold mb-0 text-shadow">{obj}</Card.Title>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <style>{`
        .text-gradient-primary {
          background: linear-gradient(90deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .premium-card {
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
          box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }

        .text-shadow {
          text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.3);
        }

        body {
          background-color: #f8f9fa;
        }
      `}</style>
    </Container>
  );
};

export default Home;
