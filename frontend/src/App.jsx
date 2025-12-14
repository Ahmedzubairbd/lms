import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Teachers from './pages/Teachers';
import Classes from './pages/Classes';
import ClassDetail from './pages/ClassDetail';
import Subjects from './pages/Subjects';
import Timetable from './pages/Timetable';
import Attendance from './pages/Attendance';
import Grades from './pages/Grades';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import MyChildren from './pages/MyChildren';
import Layout from './components/Layout';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected Routes */}
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            
            {/* Teaching staff can view students */}
            <Route path="students" element={
              <ProtectedRoute allowedRoles={['admin', 'dos', 'class_teacher', 'teacher']}>
                <Students />
              </ProtectedRoute>
            } />
            
            {/* Admin & DOS only */}
            <Route path="teachers" element={
              <ProtectedRoute allowedRoles={['admin', 'dos']}>
                <Teachers />
              </ProtectedRoute>
            } />
            
            {/* Teaching staff can view classes */}
            <Route path="classes" element={
              <ProtectedRoute allowedRoles={['admin', 'dos', 'class_teacher', 'teacher']}>
                <Classes />
              </ProtectedRoute>
            } />
            
            {/* Class detail page for managing students/subjects */}
            <Route path="classes/:id" element={
              <ProtectedRoute allowedRoles={['admin', 'dos', 'class_teacher', 'teacher']}>
                <ClassDetail />
              </ProtectedRoute>
            } />
            
            {/* Teaching staff can view subjects */}
            <Route path="subjects" element={
              <ProtectedRoute allowedRoles={['admin', 'dos', 'class_teacher', 'teacher']}>
                <Subjects />
              </ProtectedRoute>
            } />
            
            {/* Everyone can view timetable */}
            <Route path="timetable" element={<Timetable />} />
            
            {/* Everyone can view attendance (role-aware content) */}
            <Route path="attendance" element={<Attendance />} />
            
            {/* Everyone can view grades (role-aware content) */}
            <Route path="grades" element={<Grades />} />
            
            {/* Admin, DOS, Teacher, Parent can view reports */}
            <Route path="reports" element={
              <ProtectedRoute allowedRoles={['admin', 'dos', 'class_teacher', 'teacher', 'parent']}>
                <Reports />
              </ProtectedRoute>
            } />
            
            {/* Parent only */}
            <Route path="my-children" element={
              <ProtectedRoute allowedRoles={['parent']}>
                <MyChildren />
              </ProtectedRoute>
            } />
            
            {/* Everyone can view profile */}
            <Route path="profile" element={<Profile />} />
          </Route>
          
          {/* Catch all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
