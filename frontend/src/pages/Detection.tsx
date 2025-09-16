import React, { useEffect, useState } from 'react';
import { Alert, Button, Container, Table } from 'react-bootstrap';
import axios from '../services/api';

const Detection: React.FC = () => {
  const [status, setStatus] = useState('Detection is stopped.');
  const [error, setError] = useState('');
  const [cameraOn, setCameraOn] = useState(false);
  const [results, setResults] = useState<{ label: string; confidence: number }[]>([]);
  const [frameKey, setFrameKey] = useState(0);

  const startDetection = async () => {
    try {
      const res = await axios.post('/start_detection');
      setStatus(res.data.message);
      setError('');
      setCameraOn(true);
      setFrameKey(prev => prev + 1); // Force img refresh
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error starting detection');
    }
  };

  const stopDetection = async () => {
    try {
      const res = await axios.post('/stop_detection');
      setStatus(res.data.message);
      setError('');
      setCameraOn(false);
      setResults([]); // Clear detection results
      setFrameKey(prev => prev + 1); // Reset image
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error stopping detection');
    }
  };

  const fetchResults = async () => {
    try {
      const res = await axios.get('/detection_results');
      setResults(res.data);
    } catch {}
  };

  // Poll detection results only when camera is on
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (cameraOn) {
      interval = setInterval(fetchResults, 500);
    }
    return () => clearInterval(interval);
  }, [cameraOn]);

  return (
    <Container className="py-5 text-center">
      <h2>Real-Time Object Detection</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      <Alert variant="info">{status}</Alert>

      {cameraOn ? (
     <img
  key={frameKey}
  src={`http://localhost:5000/video_feed?${frameKey}`}
  alt="Live Detection"
  style={{ width: '100%', maxWidth: '500px', borderRadius: '10px' }}
/>


      ) : (
        <div
          style={{
            width: '100%',
            maxWidth: '700px',
            height: '420px',
            borderRadius: '10px',
            backgroundColor: '#333',
            color: '#fff',
              display: 'flex',
            marginLeft:'180px',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
          }}
        >
          Camera Off
        </div>
      )}

      <div className="d-flex gap-3 justify-content-center mt-3">
        <Button variant="success" onClick={startDetection} disabled={cameraOn}>
          Start Detection
        </Button>
        <Button variant="danger" onClick={stopDetection} disabled={!cameraOn}>
          Stop Detection
        </Button>
      </div>

      {results.length > 0 && (
        <Table striped bordered hover className="mt-4">
          <thead>
            <tr>
              <th>Object</th>
              <th>Confidence</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, idx) => (
              <tr key={idx}>
                <td>{r.label}</td>
                <td>{(r.confidence * 100).toFixed(2)}%</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
};

export default Detection;
