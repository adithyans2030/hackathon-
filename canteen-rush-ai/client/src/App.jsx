import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import StudentOrderDashboard from './pages/StudentOrderDashboard';
import VendorDashboard from './pages/VendorDashboard';
import VendorSelection from './pages/VendorSelection';

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/student/orders" element={<StudentOrderDashboard />} />
          <Route path="/vendor-select" element={<VendorSelection />} />
          <Route path="/vendor/:id" element={<VendorDashboard />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
