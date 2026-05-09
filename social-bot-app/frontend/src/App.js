import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles.css';

// Components
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Accounts from './pages/Accounts';
import Bots from './pages/Bots';
import Analytics from './pages/Analytics';

// Auth check
const isAuthenticated = () => {
  return localStorage.getItem('access_token') !== null;
};

// Protected Route component
const ProtectedRoute = ({ children }) => {
  return isAuthenticated() ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <div className="App">
        <Header />
        <main className="container-fluid">
          <Routes>
            <Route path="/" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/accounts" element={
              <ProtectedRoute>
                <Accounts />
              </ProtectedRoute>
            } />
            <Route path="/bots" element={
              <ProtectedRoute>
                <Bots />
              </ProtectedRoute>
            } />
            <Route path="/analytics" element={
              <ProtectedRoute>
                <Analytics />
              </ProtectedRoute>
            } />
            <Route path="/login" element={<div>Login component would go here</div>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;