import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Attendance from './pages/Attendance';
import MyAttendance from './pages/MyAttendance';
import Academics from './pages/Academics';
import Marks from './pages/Marks';
import MyMarks from './pages/MyMarks';
import Fees from './pages/Fees';
import MyFees from './pages/MyFees';
import Notices from './pages/Notices';
import MyTimetable from './pages/MyTimetable';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/students" element={<ProtectedRoute roles={['admin']}><Students /></ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute roles={['admin', 'faculty']}><Attendance /></ProtectedRoute>} />
          <Route path="/my-attendance" element={<ProtectedRoute roles={['student']}><MyAttendance /></ProtectedRoute>} />
          <Route path="/academics" element={<ProtectedRoute roles={['admin']}><Academics /></ProtectedRoute>} />
          <Route path="/marks" element={<ProtectedRoute roles={['admin', 'faculty']}><Marks /></ProtectedRoute>} />
          <Route path="/my-marks" element={<ProtectedRoute roles={['student']}><MyMarks /></ProtectedRoute>} />
          <Route path="/fees" element={<ProtectedRoute roles={['admin']}><Fees /></ProtectedRoute>} />
          <Route path="/my-fees" element={<ProtectedRoute roles={['student']}><MyFees /></ProtectedRoute>} />
          <Route path="/my-timetable" element={<ProtectedRoute roles={['student']}><MyTimetable /></ProtectedRoute>} />
          <Route path="/notices" element={<ProtectedRoute><Notices /></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
