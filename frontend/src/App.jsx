import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { DebatesList } from './pages/DebatesList';
import { DebateDetail } from './pages/DebateDetail';
import { AnalyticsDashboard } from './pages/AnalyticsDashboard';
import { Login } from './pages/Login';
import { Profile } from './pages/Profile';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<AppLayout />}>
        <Route index element={<Navigate to="/debates" replace />} />
        <Route path="debates" element={<DebatesList />} />
        <Route path="debates/:id" element={<DebateDetail />} />
        <Route path="analytics" element={<AnalyticsDashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/debates" replace />} />
      </Route>
    </Routes>
  );
}

export default App;