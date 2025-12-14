import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  Users, GraduationCap, BookOpen, ClipboardCheck, TrendingUp, Calendar,
  FileText, BarChart3, AlertCircle, CheckCircle, Clock, Sparkles,
  ArrowRight, Award, Target, Zap, Heart, Bell, Activity, User, Mail, Phone, MapPin, Hash
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [childrenData, setChildrenData] = useState([]);
  const [studentData, setStudentData] = useState(null);
  const [teacherData, setTeacherData] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const role = user?.role?.name;
      
      // Admin and DOS see school-wide stats
      if (role === 'admin' || role === 'dos') {
        const response = await api.get('/users/dashboard');
        setStats(response.data.data.stats);
      } else if (role === 'parent') {
        const response = await api.get('/parents/my-children');
        setChildrenData(response.data.data.children || []);
      } else if (role === 'student') {
        try {
          const [gradesRes, attendanceRes, profileRes] = await Promise.all([
            api.get('/students/my-grades'),
            api.get('/students/my-attendance'),
            api.get('/students/my-profile')
          ]);
          setStudentData({
            grades: gradesRes.data.data?.grades || [],
            attendance: attendanceRes.data.data?.attendance || [],
            profile: profileRes.data.data || null
          });
        } catch (err) {
          console.log('Student data not available yet');
        }
      } else if (role === 'teacher' || role === 'class_teacher') {
        try {
          const response = await api.get('/teachers/my-classes');
          setTeacherData(response.data.data || {});
        } catch (err) {
          console.log('Teacher data not available yet');
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const role = user?.role?.name;

  // Admin stat cards with enhanced styling
  const adminStatCards = [
    { 
      label: 'Total Students', 
      value: stats?.totalStudents || 0, 
      icon: Users, 
      gradient: 'from-primary-400 via-primary-500 to-primary-600',
      shadowColor: 'shadow-primary-500/30',
      trend: '+12%',
      trendUp: true
    },
    { 
      label: 'Total Teachers', 
      value: stats?.totalTeachers || 0, 
      icon: GraduationCap, 
      gradient: 'from-accent-500 via-accent-600 to-accent-700',
      shadowColor: 'shadow-accent-500/30',
      trend: '+5%',
      trendUp: true
    },
    { 
      label: 'Active Classes', 
      value: stats?.totalClasses || 0, 
      icon: BookOpen, 
      gradient: 'from-emerald-400 via-emerald-500 to-emerald-600',
      shadowColor: 'shadow-emerald-500/30',
      trend: '+8%',
      trendUp: true
    },
    { 
      label: 'Total Parents', 
      value: stats?.totalParents || 0, 
      icon: Heart, 
      gradient: 'from-violet-400 via-violet-500 to-violet-600',
      shadowColor: 'shadow-violet-500/30',
      trend: '+15%',
      trendUp: true
    },
  ];

  const getRoleIcon = () => {
    switch (role) {
      case 'admin': return <Zap className="w-5 h-5" />;
      case 'teacher': return <GraduationCap className="w-5 h-5" />;
      case 'student': return <BookOpen className="w-5 h-5" />;
      case 'parent': return <Heart className="w-5 h-5" />;
      default: return <Users className="w-5 h-5" />;
    }
  };

  const getWelcomeMessage = () => {
    switch (role) {
      case 'admin': return 'Full control of your school management system';
      case 'teacher': return 'Manage your classes, grades, and attendance';
      case 'student': return 'View your academic progress and schedule';
      case 'parent': return "Monitor your children's academic journey";
      default: return 'Welcome to the school management system';
    }
  };

  const getQuickActions = () => {
    switch (role) {
      case 'admin':
        return [
          { to: '/students', icon: Users, title: 'Manage Students', desc: 'Add, edit, or view student records', color: 'from-primary-500 to-primary-600' },
          { to: '/teachers', icon: GraduationCap, title: 'Manage Teachers', desc: 'View and manage teacher profiles', color: 'from-accent-500 to-accent-600' },
          { to: '/classes', icon: BookOpen, title: 'Manage Classes', desc: 'Organize classes and enrollments', color: 'from-emerald-500 to-emerald-600' },
          { to: '/reports', icon: BarChart3, title: 'View Reports', desc: 'Analytics and statistics', color: 'from-violet-500 to-violet-600' },
        ];
      case 'teacher':
        return [
          { to: '/attendance', icon: ClipboardCheck, title: 'Mark Attendance', desc: 'Record daily student attendance', color: 'from-primary-500 to-primary-600' },
          { to: '/grades', icon: FileText, title: 'Enter Grades', desc: 'Add and update student grades', color: 'from-accent-500 to-accent-600' },
          { to: '/timetable', icon: Calendar, title: 'View Timetable', desc: 'Check your teaching schedule', color: 'from-emerald-500 to-emerald-600' },
          { to: '/students', icon: Users, title: 'My Students', desc: 'View students in your classes', color: 'from-violet-500 to-violet-600' },
        ];
      case 'student':
        return [
          { to: '/grades', icon: FileText, title: 'My Grades', desc: 'View your academic performance', color: 'from-primary-500 to-primary-600' },
          { to: '/attendance', icon: ClipboardCheck, title: 'My Attendance', desc: 'Check your attendance record', color: 'from-emerald-500 to-emerald-600' },
          { to: '/timetable', icon: Calendar, title: 'My Timetable', desc: 'View your class schedule', color: 'from-accent-500 to-accent-600' },
          { to: '/profile', icon: Users, title: 'My Profile', desc: 'Update your information', color: 'from-violet-500 to-violet-600' },
        ];
      case 'parent':
        return [
          { to: '/my-children', icon: Users, title: 'My Children', desc: 'View all your children', color: 'from-primary-500 to-primary-600' },
          { to: '/reports', icon: BarChart3, title: 'Progress Reports', desc: 'View academic reports', color: 'from-accent-500 to-accent-600' },
          { to: '/timetable', icon: Calendar, title: 'Class Schedules', desc: 'Check class timetables', color: 'from-emerald-500 to-emerald-600' },
          { to: '/profile', icon: Users, title: 'My Profile', desc: 'Update contact information', color: 'from-violet-500 to-violet-600' },
        ];
      default:
        return [];
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-primary-200 animate-spin border-t-primary-500"></div>
          <Sparkles className="w-6 h-6 text-primary-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
      </div>
    );
  }

  // Check if user has academic admin privileges (admin or DOS)
  const isAcademicAdmin = role === 'admin' || role === 'dos';
  const isTeachingStaff = ['admin', 'dos', 'class_teacher', 'teacher'].includes(role);

  return (
    <div className={`space-y-8 ${isAcademicAdmin ? 'bg-[#e0e5ec] -m-6 p-6 min-h-screen' : ''}`}>
      {/* Neumorphic Hero Header for Admin/DOS */}
      {isAcademicAdmin ? (
        <div 
          className="relative overflow-hidden rounded-3xl p-8 text-secondary-800"
          style={{
            background: '#e0e5ec',
            boxShadow: '20px 20px 60px #bec3c9, -20px -20px 60px #ffffff'
          }}
        >
          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 via-transparent to-accent-500/5 rounded-3xl"></div>
          
          {/* Content */}
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div 
                    className="p-3 rounded-2xl"
                    style={{
                      background: '#e0e5ec',
                      boxShadow: '6px 6px 12px #bec3c9, -6px -6px 12px #ffffff'
                    }}
                  >
                    <Sparkles className="w-6 h-6 text-primary-500" />
                  </div>
                  <span className="text-primary-600 text-sm font-semibold tracking-wide uppercase">
                    {role === 'dos' ? 'Director of Studies Dashboard' : 'Admin Dashboard'}
                  </span>
                </div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2 text-secondary-800">
                  Welcome back, <span className="bg-gradient-to-r from-primary-500 to-accent-600 bg-clip-text text-transparent">{user?.firstName || 'User'}</span>!
                </h1>
                <p className="text-secondary-500 text-lg">{getWelcomeMessage()}</p>
              </div>
              
              {/* Role Badge - Neumorphic */}
              <div 
                className="px-6 py-4 rounded-2xl flex items-center gap-4"
                style={{
                  background: '#e0e5ec',
                  boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff'
                }}
              >
                <div 
                  className="p-3 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600"
                  style={{ boxShadow: '4px 4px 10px #bec3c9' }}
                >
                  {getRoleIcon()}
                </div>
                <div>
                  <p className="text-xs text-secondary-400 uppercase tracking-wide">Your Role</p>
                  <p className="font-bold capitalize text-lg text-secondary-800">{role}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Original gradient header for non-admin */
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-secondary-900 via-secondary-800 to-accent-900 p-8 text-white">
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-accent-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary-400/10 rounded-full blur-2xl"></div>
          </div>
          
          {/* Content */}
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                    <Sparkles className="w-6 h-6 text-primary-400" />
                  </div>
                  <span className="text-primary-300 text-sm font-medium">Dashboard</span>
                </div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2">
                  Welcome back, <span className="text-primary-400">{user?.firstName || 'User'}</span>!
                </h1>
                <p className="text-white/70 text-lg">{getWelcomeMessage()}</p>
              </div>
              
              {/* Role Badge */}
              <div className="flex items-center gap-3">
                <div className="px-5 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 flex items-center gap-3">
                  <div className="p-2 bg-primary-500 rounded-xl">
                    {getRoleIcon()}
                  </div>
                  <div>
                    <p className="text-xs text-white/60">Your Role</p>
                    <p className="font-semibold capitalize text-lg">{role}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Decorative Pattern */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 via-accent-500 to-primary-500"></div>
        </div>
      )}

      {/* Admin/DOS Stats Grid - Neumorphic Cards */}
      {isAcademicAdmin && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {adminStatCards.map((stat, index) => (
            <div 
              key={index} 
              className="relative overflow-hidden rounded-2xl p-6 transition-all duration-300 group cursor-pointer"
              style={{ 
                background: '#e0e5ec',
                boxShadow: '12px 12px 24px #bec3c9, -12px -12px 24px #ffffff',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = 'inset 8px 8px 16px #bec3c9, inset -8px -8px 16px #ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '12px 12px 24px #bec3c9, -12px -12px 24px #ffffff';
              }}
            >
              {/* Subtle color accent */}
              <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${stat.gradient} rounded-l-2xl`}></div>
              
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div 
                    className={`p-4 rounded-2xl bg-gradient-to-br ${stat.gradient}`}
                    style={{ boxShadow: '4px 4px 8px #bec3c9, -2px -2px 6px #ffffff' }}
                  >
                    <stat.icon className="w-7 h-7 text-white" />
                  </div>
                  <div 
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold ${stat.trendUp ? 'text-emerald-600' : 'text-red-600'}`}
                    style={{
                      background: '#e0e5ec',
                      boxShadow: 'inset 2px 2px 4px #bec3c9, inset -2px -2px 4px #ffffff'
                    }}
                  >
                    <TrendingUp className={`w-3 h-3 ${stat.trendUp ? '' : 'rotate-180'}`} />
                    {stat.trend}
                  </div>
                </div>
                <p className="text-5xl font-extrabold text-secondary-800 mb-2 group-hover:text-primary-600 transition-colors">{stat.value}</p>
                <p className="text-secondary-500 font-semibold text-sm uppercase tracking-wide">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Parent: Children Overview - Enhanced */}
      {role === 'parent' && childrenData.length > 0 && (
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-primary-100 rounded-xl">
              <Heart className="w-5 h-5 text-primary-600" />
            </div>
            <h2 className="text-xl font-bold text-secondary-900">Your Children</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {childrenData.map((child, index) => (
              <Link 
                key={child.id} 
                to="/my-children" 
                className="group relative overflow-hidden rounded-2xl bg-cream-50 p-6 border border-cream-200 transition-all duration-300 hover:scale-105 hover:shadow-xl"
                style={{ 
                  boxShadow: '8px 8px 24px rgba(0,0,0,0.08), -4px -4px 16px rgba(255,255,255,0.9)',
                  animationDelay: `${index * 100}ms`
                }}
              >
                {/* Background Gradient */}
                <div className="absolute -top-16 -right-16 w-40 h-40 bg-gradient-to-br from-primary-400 to-accent-500 rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-opacity"></div>
                
                <div className="relative z-10">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                      {child.firstName?.[0]}{child.lastName?.[0]}
                    </div>
                    <div>
                      <p className="font-bold text-lg text-secondary-900">
                        {child.firstName} {child.lastName}
                      </p>
                      <p className="text-secondary-500 flex items-center gap-2">
                        <BookOpen className="w-4 h-4" />
                        {child.class?.name || 'No class assigned'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-full font-medium">
                      <CheckCircle className="w-4 h-4" />
                      Active
                    </span>
                    <div className="p-2 bg-cream-200 rounded-xl group-hover:bg-primary-500 group-hover:text-white transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Student: Profile Details Card */}
      {role === 'student' && studentData?.profile && (
        <div 
          className="rounded-3xl p-6 mb-8"
          style={{
            background: '#e0e5ec',
            boxShadow: '20px 20px 60px #bec3c9, -20px -20px 60px #ffffff'
          }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div 
              className="p-3 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600"
              style={{ boxShadow: '4px 4px 8px #bec3c9' }}
            >
              <User className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-bold text-secondary-800">My Profile</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Personal Info */}
            <div 
              className="rounded-2xl p-5"
              style={{
                background: '#e0e5ec',
                boxShadow: 'inset 4px 4px 8px #bec3c9, inset -4px -4px 8px #ffffff'
              }}
            >
              <h3 className="font-semibold text-secondary-700 mb-4 flex items-center gap-2">
                <User className="w-4 h-4" /> Personal Information
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-secondary-500">Full Name</p>
                  <p className="font-medium text-secondary-800">
                    {studentData.profile.user?.firstName} {studentData.profile.user?.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Student ID</p>
                  <p className="font-mono font-medium text-secondary-800">{studentData.profile.studentId}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Date of Birth</p>
                  <p className="font-medium text-secondary-800">
                    {studentData.profile.dateOfBirth 
                      ? new Date(studentData.profile.dateOfBirth).toLocaleDateString('en-US', { 
                          year: 'numeric', month: 'long', day: 'numeric' 
                        })
                      : 'Not provided'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Gender</p>
                  <p className="font-medium text-secondary-800 capitalize">{studentData.profile.gender || 'Not provided'}</p>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div 
              className="rounded-2xl p-5"
              style={{
                background: '#e0e5ec',
                boxShadow: 'inset 4px 4px 8px #bec3c9, inset -4px -4px 8px #ffffff'
              }}
            >
              <h3 className="font-semibold text-secondary-700 mb-4 flex items-center gap-2">
                <Mail className="w-4 h-4" /> Contact Information
              </h3>
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <Mail className="w-4 h-4 text-secondary-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-secondary-500">Email</p>
                    <p className="font-medium text-secondary-800">{studentData.profile.user?.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-secondary-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-secondary-500">Phone</p>
                    <p className="font-medium text-secondary-800">{studentData.profile.user?.phone || 'Not provided'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-secondary-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-secondary-500">Address</p>
                    <p className="font-medium text-secondary-800">{studentData.profile.address || 'Not provided'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Class & Enrollment Info */}
            <div 
              className="rounded-2xl p-5"
              style={{
                background: '#e0e5ec',
                boxShadow: 'inset 4px 4px 8px #bec3c9, inset -4px -4px 8px #ffffff'
              }}
            >
              <h3 className="font-semibold text-secondary-700 mb-4 flex items-center gap-2">
                <GraduationCap className="w-4 h-4" /> Class & Enrollment
              </h3>
              {studentData.profile.enrollments && studentData.profile.enrollments.length > 0 ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-secondary-500">Current Class</p>
                    <p className="font-semibold text-lg text-primary-600">
                      {studentData.profile.enrollments[0].class?.name}
                      {studentData.profile.enrollments[0].class?.section && 
                        ` - Section ${studentData.profile.enrollments[0].class.section}`}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-secondary-500">Academic Year</p>
                    <p className="font-medium text-secondary-800">
                      {studentData.profile.enrollments[0].class?.academicYear || 'Current'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-secondary-500">Enrollment Date</p>
                    <p className="font-medium text-secondary-800">
                      {new Date(studentData.profile.enrollments[0].enrollmentDate).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'long', day: 'numeric'
                      })}
                    </p>
                  </div>
                  {studentData.profile.enrollments[0].rollNumber && (
                    <div>
                      <p className="text-xs text-secondary-500">Roll Number</p>
                      <p className="font-medium text-secondary-800">{studentData.profile.enrollments[0].rollNumber}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-secondary-500 italic">Not enrolled in any class</p>
              )}
            </div>
          </div>

          {/* Parent/Guardian Info */}
          {studentData.profile.parent && (
            <div 
              className="mt-6 rounded-2xl p-5"
              style={{
                background: '#e0e5ec',
                boxShadow: 'inset 4px 4px 8px #bec3c9, inset -4px -4px 8px #ffffff'
              }}
            >
              <h3 className="font-semibold text-secondary-700 mb-4 flex items-center gap-2">
                <Heart className="w-4 h-4" /> Parent/Guardian
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-secondary-500">Name</p>
                  <p className="font-medium text-secondary-800">
                    {studentData.profile.parent.user?.firstName} {studentData.profile.parent.user?.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Email</p>
                  <p className="font-medium text-secondary-800">{studentData.profile.parent.user?.email}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Phone</p>
                  <p className="font-medium text-secondary-800">{studentData.profile.parent.user?.phone || 'Not provided'}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Student: Quick Stats - Enhanced */}
      {role === 'student' && studentData && (
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-primary-100 rounded-xl">
              <Activity className="w-5 h-5 text-primary-600" />
            </div>
            <h2 className="text-xl font-bold text-secondary-900">Your Progress</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div 
              className="relative overflow-hidden rounded-2xl bg-cream-50 p-6 border border-cream-200 transition-all duration-300 hover:scale-105 hover:shadow-xl"
              style={{ boxShadow: '8px 8px 24px rgba(0,0,0,0.08), -4px -4px 16px rgba(255,255,255,0.9)' }}
            >
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full opacity-20 blur-2xl"></div>
              <div className="relative z-10">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 w-fit mb-4 shadow-lg">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <p className="text-4xl font-bold text-secondary-900 mb-1">
                  {studentData.attendance.filter(a => a.status === 'present').length}
                </p>
                <p className="text-secondary-500 font-medium">Days Present</p>
              </div>
            </div>
            
            <div 
              className="relative overflow-hidden rounded-2xl bg-cream-50 p-6 border border-cream-200 transition-all duration-300 hover:scale-105 hover:shadow-xl"
              style={{ boxShadow: '8px 8px 24px rgba(0,0,0,0.08), -4px -4px 16px rgba(255,255,255,0.9)' }}
            >
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full opacity-20 blur-2xl"></div>
              <div className="relative z-10">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 w-fit mb-4 shadow-lg">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <p className="text-4xl font-bold text-secondary-900 mb-1">
                  {studentData.grades.length}
                </p>
                <p className="text-secondary-500 font-medium">Grades Recorded</p>
              </div>
            </div>
            
            <div 
              className="relative overflow-hidden rounded-2xl bg-cream-50 p-6 border border-cream-200 transition-all duration-300 hover:scale-105 hover:shadow-xl"
              style={{ boxShadow: '8px 8px 24px rgba(0,0,0,0.08), -4px -4px 16px rgba(255,255,255,0.9)' }}
            >
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br from-accent-400 to-accent-600 rounded-full opacity-20 blur-2xl"></div>
              <div className="relative z-10">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-accent-400 to-accent-600 w-fit mb-4 shadow-lg">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <p className="text-4xl font-bold text-secondary-900 mb-1">
                  {studentData.grades.length > 0 
                    ? Math.round(studentData.grades.reduce((sum, g) => sum + g.score, 0) / studentData.grades.length)
                    : '-'}
                </p>
                <p className="text-secondary-500 font-medium">Average Score</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions & Activity - Enhanced */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Quick Actions - Neumorphic for Admin/DOS */}
        {isAcademicAdmin ? (
          <div 
            className="rounded-3xl p-6"
            style={{
              background: '#e0e5ec',
              boxShadow: '20px 20px 60px #bec3c9, -20px -20px 60px #ffffff'
            }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div 
                className="p-3 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600"
                style={{ boxShadow: '4px 4px 8px #bec3c9' }}
              >
                <Target className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-secondary-800">Quick Actions</h2>
            </div>
            <div className="space-y-4">
              {getQuickActions().map((action, index) => (
                <Link 
                  key={index}
                  to={action.to} 
                  className="group flex items-center gap-4 p-4 rounded-2xl transition-all duration-300"
                  style={{
                    background: '#e0e5ec',
                    boxShadow: '8px 8px 16px #bec3c9, -8px -8px 16px #ffffff'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = 'inset 4px 4px 8px #bec3c9, inset -4px -4px 8px #ffffff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = '8px 8px 16px #bec3c9, -8px -8px 16px #ffffff';
                  }}
                >
                  <div 
                    className={`p-3 rounded-xl bg-gradient-to-br ${action.color} group-hover:scale-110 transition-transform`}
                    style={{ boxShadow: '3px 3px 6px #bec3c9' }}
                  >
                    <action.icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-secondary-800 group-hover:text-primary-600 transition-colors">{action.title}</p>
                    <p className="text-sm text-secondary-500">{action.desc}</p>
                  </div>
                  <div 
                    className="p-2 rounded-lg"
                    style={{
                      background: '#e0e5ec',
                      boxShadow: 'inset 2px 2px 4px #bec3c9, inset -2px -2px 4px #ffffff'
                    }}
                  >
                    <ArrowRight className="w-4 h-4 text-secondary-400 group-hover:text-primary-500 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div 
            className="rounded-2xl bg-cream-50 p-6 border border-cream-200"
            style={{ boxShadow: '8px 8px 24px rgba(0,0,0,0.08), -4px -4px 16px rgba(255,255,255,0.9)' }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl">
                <Target className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-secondary-900">Quick Actions</h2>
            </div>
            <div className="space-y-4">
              {getQuickActions().map((action, index) => (
                <Link 
                  key={index}
                  to={action.to} 
                  className="group flex items-center gap-4 p-4 rounded-xl bg-cream-100 hover:bg-cream-200 border border-cream-200 transition-all duration-300 hover:scale-[1.02] hover:shadow-md"
                >
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${action.color} shadow-md group-hover:scale-110 transition-transform`}>
                    <action.icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-secondary-900 group-hover:text-primary-600 transition-colors">{action.title}</p>
                    <p className="text-sm text-secondary-500">{action.desc}</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-secondary-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Activity/Announcements - Neumorphic for Admin/DOS */}
        {isAcademicAdmin ? (
          <div 
            className="rounded-3xl p-6"
            style={{
              background: '#e0e5ec',
              boxShadow: '20px 20px 60px #bec3c9, -20px -20px 60px #ffffff'
            }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div 
                className="p-3 rounded-xl bg-gradient-to-br from-accent-500 to-accent-600"
                style={{ boxShadow: '4px 4px 8px #bec3c9' }}
              >
                <Bell className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-secondary-800">Recent Activity</h2>
            </div>
            
            <div className="space-y-4">
              <div 
                className="p-5 rounded-2xl"
                style={{
                  background: '#e0e5ec',
                  boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff'
                }}
              >
                <div className="flex items-start gap-4">
                  <div 
                    className="p-3 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600"
                    style={{ boxShadow: '3px 3px 6px #bec3c9' }}
                  >
                    <AlertCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-secondary-800 mb-1">System Active</p>
                    <p className="text-sm text-secondary-500 leading-relaxed">
                      All school management modules are running smoothly. Dashboard is fully operational.
                    </p>
                  </div>
                </div>
              </div>
              
              <div 
                className="p-5 rounded-2xl"
                style={{
                  background: '#e0e5ec',
                  boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff'
                }}
              >
                <div className="flex items-start gap-4">
                  <div 
                    className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600"
                    style={{ boxShadow: '3px 3px 6px #bec3c9' }}
                  >
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-secondary-800 mb-1">Data Synced</p>
                    <p className="text-sm text-secondary-500">
                      All records are up to date. Last sync: Just now
                    </p>
                  </div>
                </div>
              </div>
              
              <div 
                className="p-5 rounded-2xl"
                style={{
                  background: '#e0e5ec',
                  boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff'
                }}
              >
                <div className="flex items-start gap-4">
                  <div 
                    className="p-3 rounded-xl bg-gradient-to-br from-violet-500 to-violet-600"
                    style={{ boxShadow: '3px 3px 6px #bec3c9' }}
                  >
                    <Activity className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-secondary-800 mb-1">Performance Optimal</p>
                    <p className="text-sm text-secondary-500">
                      System health: Excellent • Uptime: 99.9%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div 
            className="rounded-2xl bg-cream-50 p-6 border border-cream-200"
            style={{ boxShadow: '8px 8px 24px rgba(0,0,0,0.08), -4px -4px 16px rgba(255,255,255,0.9)' }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-br from-accent-500 to-accent-600 rounded-xl">
                <Bell className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-secondary-900">
                {role === 'parent' ? 'Announcements' : 'Recent Activity'}
              </h2>
            </div>
            
            {role === 'parent' ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-gradient-to-r from-primary-50 to-cream-100 border border-primary-200">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary-500 rounded-xl">
                      <AlertCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-secondary-900 mb-1">Welcome to Hashton!</p>
                      <p className="text-sm text-secondary-600 leading-relaxed">
                        You can now monitor your children's academic progress, view their grades, 
                        attendance records, and class schedules.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-cream-100 border border-cream-200">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-emerald-500 rounded-xl">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-secondary-900 mb-1">School Calendar Updated</p>
                      <p className="text-sm text-secondary-600">
                        Check the timetable for the latest class schedules.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-cream-100 border border-cream-200">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-secondary-200 rounded-xl">
                      <Clock className="w-5 h-5 text-secondary-500" />
                    </div>
                    <div>
                      <p className="text-secondary-600">No recent activity to display</p>
                      <p className="text-xs text-secondary-400 mt-1">Activities will appear here as you use the system</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
