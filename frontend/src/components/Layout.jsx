import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  FileText,
  User,
  LogOut,
  Menu,
  X,
  BookMarked,
  Calendar,
  BarChart3,
} from 'lucide-react';
import { useState } from 'react';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Define teaching roles for access control
  const TEACHING_ROLES = ['admin', 'dos', 'class_teacher', 'teacher'];
  const ACADEMIC_ADMIN_ROLES = ['admin', 'dos'];
  const CLASS_MANAGEMENT_ROLES = ['admin', 'dos', 'class_teacher'];

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/students', icon: Users, label: 'Students', roles: [...CLASS_MANAGEMENT_ROLES, 'teacher'] },
    { to: '/teachers', icon: GraduationCap, label: 'Teachers', roles: ACADEMIC_ADMIN_ROLES },
    { to: '/classes', icon: BookOpen, label: 'Classes', roles: TEACHING_ROLES },
    { to: '/subjects', icon: BookMarked, label: 'Subjects', roles: TEACHING_ROLES },
    { to: '/timetable', icon: Calendar, label: 'Timetable' },
    { to: '/attendance', icon: ClipboardCheck, label: 'Attendance' },
    { to: '/grades', icon: FileText, label: 'Grades' },
    { to: '/reports', icon: BarChart3, label: 'Reports', roles: [...TEACHING_ROLES, 'parent'] },
    { to: '/my-children', icon: Users, label: 'My Children', roles: ['parent'] },
    { to: '/profile', icon: User, label: 'Profile' },
  ];

  // Helper to display friendly role names
  const getRoleDisplayName = (roleName) => {
    const roleNames = {
      admin: 'Admin',
      dos: 'Dir. of Studies',
      class_teacher: 'Class Teacher',
      teacher: 'Teacher',
      student: 'Student',
      parent: 'Parent',
    };
    return roleNames[roleName] || roleName;
  };

  const filteredNavItems = navItems.filter(
    (item) => !item.roles || item.roles.includes(user?.role?.name)
  );

  return (
    <div className="min-h-screen bg-cream-100 flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-sidebar transform transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-secondary-800">
            <div className="flex items-center gap-3">
              <div className="bg-primary-500 p-2 rounded-lg">
                <GraduationCap className="w-6 h-6 text-secondary-900" />
              </div>
              <span className="text-xl font-bold text-cream-100">Clevers</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {filteredNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-500 text-secondary-900 font-semibold'
                      : 'text-cream-300 hover:bg-secondary-800 hover:text-cream-100'
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* User & Logout */}
          <div className="p-4 border-t border-secondary-800">
            <div className="flex items-center gap-3 px-4 py-2 mb-2">
              <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-secondary-900 font-medium">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-cream-100 truncate">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-cream-400">{getRoleDisplayName(user?.role?.name)}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 text-cream-300 hover:bg-secondary-800 hover:text-cream-100 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-cream-50 shadow-sm border-b border-cream-300 px-4 py-3 lg:px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-secondary-600 hover:bg-cream-200 rounded-lg"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-semibold text-secondary-800">
              Welcome, {user?.firstName}!
            </h1>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
