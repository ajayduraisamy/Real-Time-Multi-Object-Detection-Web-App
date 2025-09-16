import React, { useEffect, useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import Footer from './components/Footer';
import Header from './components/Header';
import Detection from './pages/Detection';
import Home from './pages/Home';
import Login from './pages/Login';
import MyDetection from './pages/MyDetection';
import Profile from './pages/Profile';
import Register from './pages/Register';
import axios from './services/api';

const App: React.FC = () => {
  const [user, setUser] = useState<{ name: string; email: string; user_id: number } | null>(null);
  const navigate = useNavigate();
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get('/current_user', { withCredentials: true });
        if (res.data.user_id) {
          setUser({
            user_id: res.data.user_id,
            email: res.data.email,
            name: res.data.name,
          });
        } else {
          setUser(null);
        }
        console.log(res.data);
      } catch (err) {
        console.error('Failed to fetch user', err);
        setUser(null);
      }
    };

    fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      await axios.post('/logout', {}, { withCredentials: true });
      setUser(null);
      navigate('/login');
    } catch (err) {
      console.error('Logout failed');
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header
        isLoggedIn={!!user}
        username={user?.name}
        onLogout={handleLogout}
      />

      <main className="flex-fill">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/detection" element={<Detection />} />
          <Route path="/my-detection" element={<MyDetection />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
};

export default App;
