import { lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Code splitting: each page (and the charts library) loads only when it is opened
const Overview = lazy(() => import('./pages/Overview'));
const CrowdEntries = lazy(() => import('./pages/CrowdEntries'));

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Overview />} />
          <Route path="/entries" element={<CrowdEntries />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
