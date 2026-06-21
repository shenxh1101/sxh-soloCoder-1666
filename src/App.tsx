import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Warning from '@/pages/Warning';
import Briefing from '@/pages/Briefing';
import Export from '@/pages/Export';
import Logs from '@/pages/Logs';
import AppLayout from '@/components/AppLayout';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/warning" element={<Warning />} />
          <Route path="/briefing" element={<Briefing />} />
          <Route path="/export" element={<Export />} />
          <Route path="/logs" element={<Logs />} />
        </Route>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}
