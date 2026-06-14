import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import StudentDashboard from './pages/student/StudentDashboard';
import ExamList from './pages/student/ExamList';
import ExamInterface from './pages/student/ExamInterface';
import ResultsPage from './pages/student/ResultsPage';
import AnalyticsPage from './pages/student/AnalyticsPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboard from './pages/admin/AdminDashboard';
import CreateExam from './pages/admin/CreateExam';
import ExamDetail from './pages/admin/ExamDetail';
import AIGenerator from './pages/admin/AIGenerator';
import MonitorExams from './pages/admin/MonitorExams';
import ManageStudents from './pages/admin/ManageStudents';
import QuestionBank from './pages/admin/QuestionBank';
import LandingPage from './pages/LandingPage';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/student'} />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={user.role === 'ADMIN' ? '/admin' : '/student'} /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to={user.role === 'ADMIN' ? '/admin' : '/student'} /> : <RegisterPage />} />

      {/* Student Routes */}
      <Route path="/student" element={<ProtectedRoute role="STUDENT"><Layout /></ProtectedRoute>}>
        <Route index element={<StudentDashboard />} />
        <Route path="exams" element={<ExamList />} />
        <Route path="results" element={<ResultsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      <Route path="/student/exam/:examId" element={
        <ProtectedRoute role="STUDENT"><ExamInterface /></ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute role="ADMIN"><Layout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="create-exam" element={<CreateExam />} />
        <Route path="exams/:examId" element={<ExamDetail />} />
        <Route path="questions" element={<QuestionBank />} />
        <Route path="ai-generator" element={<AIGenerator />} />
        <Route path="monitor" element={<MonitorExams />} />
        <Route path="students" element={<ManageStudents />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      <Route path="/" element={user ? <Navigate to={user.role === 'ADMIN' ? '/admin' : '/student'} /> : <LandingPage />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
