import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';

import FeedbackList from './components/FeedbackList';
import AddFeedback from './components/AddFeedback';
import AdminDashboard from './components/AdminDashboard';
import { useState, useEffect } from 'react';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loggedInUser = localStorage.getItem('user');
    if (loggedInUser) {
      setUser(JSON.parse(loggedInUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <Router>
      <Navbar user={user} onLogout={handleLogout} />
      <div className="container mt-4">
        <Routes>
          <Route path="/" element={<Navigate to="/feedback" />} />
          <Route path="/login" element={user ? <Navigate to="/feedback" /> : <Login onLogin={handleLogin} />} />
          <Route path="/register" element={user ? <Navigate to="/feedback" /> : <Register />} />
          <Route path="/feedback" element={<FeedbackList />} />
          <Route path="/add-feedback" element={<AddFeedback user={user} />} />
          <Route path="/admin" element={user?.role === 'ADMIN' ? <AdminDashboard /> : <Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
