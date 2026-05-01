import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import LoginPage from './pages/auth/LoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import GroupManagement from './pages/admin/GroupManagement';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherSubjectManagement from './pages/teacher/SubjectManagement';
import AdminSubjectManagement from './pages/admin/SubjectManagement';
import TestManagement from './pages/teacher/TestManagement';
import QuestionManagement from './pages/teacher/QuestionManagement';
import TestResults from './pages/teacher/TestResults';
import GroupList from './pages/teacher/GroupList';
import AssignmentList from './pages/teacher/AssignmentList';
import StudentPortal from './pages/student/StudentPortal';
import MyGroups from './pages/student/MyGroups';
import Assignments from './pages/student/Assignments';
import AssignmentTake from './pages/student/AssignmentTake';
import Attempts from './pages/student/Attempts';
import { useAuthStore } from './store/useAuthStore';
import type { UserRole } from './types';

// Protected Route Component
const ProtectedRoute = ({ 
  children, 
  allowedRoles 
}: { 
  children: React.ReactNode; 
  allowedRoles?: UserRole[] 
}) => {
  const { user, token } = useAuthStore();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const defaultPath = user.role === 'ADMIN' ? '/admin/users' : user.role === 'TEACHER' ? '/teacher' : '/student';
    return <Navigate to={defaultPath} replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        <Route 
          path="/admin/*" 
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <Routes>
                <Route index element={<Navigate to="/admin/users" replace />} />
                <Route path="users" element={<UserManagement />} />
                <Route path="groups" element={<GroupManagement />} />
                <Route path="subjects" element={<AdminSubjectManagement />} />
              </Routes>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/teacher/*" 
          element={
            <ProtectedRoute allowedRoles={['TEACHER']}>
              <Routes>
                <Route index element={<TeacherDashboard />} />
                <Route path="subjects" element={<TeacherSubjectManagement />} />
                <Route path="tests" element={<TestManagement />} />
                <Route path="tests/:testId/questions" element={<QuestionManagement />} />
                <Route path="assignments/:assignmentId/results" element={<TestResults />} />
                <Route path="assignments" element={<AssignmentList />} />
                <Route path="groups" element={<GroupList />} />
              </Routes>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/student/*" 
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <Routes>
                <Route index element={<StudentPortal />} />
                <Route path="groups" element={<MyGroups />} />
                <Route path="assignments" element={<Assignments />} />
                <Route path="assignments/:assignmentId/take" element={<AssignmentTake />} />
                <Route path="attempts" element={<Attempts />} />
              </Routes>
            </ProtectedRoute>
          } 
        />

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster position="top-right" richColors theme="dark" />
    </Router>
  );
}

export default App;