import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Mail, Lock, User, Loader2, Eye, EyeOff, BookOpen } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#e0e5ec]">
      {/* Left Side - Animated Welcome */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-12 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-32 left-16 w-36 h-36 bg-accent-300/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-24 right-24 w-44 h-44 bg-primary-300/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/3 right-1/3 w-28 h-28 bg-secondary-300/20 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
        </div>

        {/* Animated Character Section */}
        <div className="relative z-10 text-center">
          {/* Animated Teacher Character */}
          <div className="relative mb-8">
            <div className="relative inline-block animate-float">
              {/* Shadow */}
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-28 h-4 bg-secondary-400/30 rounded-full blur-sm animate-pulse"></div>
              
              {/* Character container */}
              <div className="relative">
                {/* Graduation cap */}
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-20">
                  <div className="w-20 h-3 bg-secondary-800 rounded-sm"></div>
                  <div className="w-12 h-10 mx-auto bg-secondary-800 rounded-b-lg -mt-1 relative">
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-primary-500 rounded-full"></div>
                    <div className="absolute -top-1 left-1/2 w-8 h-6 border-t-2 border-primary-500 transform -translate-x-1/2 rotate-12 origin-left"></div>
                    <div className="absolute -right-4 top-0 w-2 h-2 bg-primary-500 rounded-full animate-swing origin-left"></div>
                  </div>
                </div>

                {/* Head */}
                <div className="w-28 h-28 mx-auto rounded-full bg-gradient-to-br from-amber-200 to-amber-300 relative shadow-lg mt-4"
                  style={{ boxShadow: '8px 8px 16px #bec3c9, -8px -8px 16px #ffffff' }}>
                  {/* Glasses */}
                  <div className="absolute top-10 left-4 flex gap-3">
                    <div className="w-6 h-5 border-2 border-secondary-700 rounded-full bg-white/30"></div>
                    <div className="w-6 h-5 border-2 border-secondary-700 rounded-full bg-white/30"></div>
                    <div className="absolute top-2 left-6 w-3 h-0.5 bg-secondary-700"></div>
                  </div>
                  {/* Eyes behind glasses */}
                  <div className="absolute top-12 left-5 w-3 h-3 bg-secondary-900 rounded-full"></div>
                  <div className="absolute top-12 right-5 w-3 h-3 bg-secondary-900 rounded-full"></div>
                  {/* Smile */}
                  <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-10 h-5 border-b-4 border-secondary-700 rounded-b-full"></div>
                </div>

                {/* Body */}
                <div className="w-40 h-36 mx-auto -mt-4 bg-gradient-to-b from-accent-600 to-accent-700 rounded-t-3xl relative"
                  style={{ boxShadow: '8px 8px 16px #bec3c9, -8px -8px 16px #ffffff' }}>
                  {/* Tie */}
                  <div className="absolute top-2 left-1/2 -translate-x-1/2">
                    <div className="w-4 h-3 bg-primary-500 rounded-t-sm"></div>
                    <div className="w-6 h-12 bg-primary-500 clip-tie mx-auto -mt-0.5" style={{ clipPath: 'polygon(20% 0%, 80% 0%, 100% 100%, 50% 80%, 0% 100%)' }}></div>
                  </div>
                  {/* Arms */}
                  <div className="absolute top-10 -left-8 w-10 h-24 bg-gradient-to-b from-accent-600 to-accent-700 rounded-full transform rotate-6">
                    {/* Hand with welcome gesture */}
                    <div className="absolute -bottom-2 left-0 w-8 h-8 bg-amber-200 rounded-full flex items-center justify-center animate-wave origin-top"
                      style={{ animationDuration: '1s' }}>
                      👋
                    </div>
                  </div>
                  <div className="absolute top-10 -right-5 w-10 h-24 bg-gradient-to-b from-accent-600 to-accent-700 rounded-full transform -rotate-12">
                    {/* Hand holding clipboard */}
                    <div className="absolute -bottom-2 -right-4 transform rotate-12">
                      <div className="w-12 h-16 bg-cream-100 rounded-lg shadow-lg flex flex-col items-center justify-center p-1"
                        style={{ boxShadow: '4px 4px 8px #bec3c9' }}>
                        <div className="w-8 h-1 bg-secondary-300 rounded mb-1"></div>
                        <div className="w-8 h-1 bg-secondary-300 rounded mb-1"></div>
                        <div className="w-6 h-1 bg-secondary-300 rounded mb-1"></div>
                        <div className="w-8 h-1 bg-primary-400 rounded"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Welcome text */}
          <div className="space-y-4">
            <div className="inline-block px-6 py-3 rounded-2xl bg-[#e0e5ec]"
              style={{ boxShadow: '8px 8px 16px #bec3c9, -8px -8px 16px #ffffff' }}>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-accent-600 via-primary-600 to-secondary-600 bg-clip-text text-transparent">
                Join Us at
              </h1>
            </div>
            <h2 className="text-5xl font-extrabold text-secondary-800 tracking-tight">
              Clevers <span className="text-accent-600">Origin</span>
            </h2>
            <p className="text-secondary-500 text-lg max-w-sm mx-auto mt-4">
              Begin your educational adventure today 🚀
            </p>

            {/* Role badges */}
            <div className="flex flex-wrap justify-center gap-3 mt-6">
              <div className="px-4 py-2 rounded-xl bg-[#e0e5ec] text-secondary-600 text-sm font-medium animate-float"
                style={{ boxShadow: '4px 4px 8px #bec3c9, -4px -4px 8px #ffffff', animationDelay: '0.1s' }}>
                👨‍🎓 Student
              </div>
              <div className="px-4 py-2 rounded-xl bg-[#e0e5ec] text-secondary-600 text-sm font-medium animate-float"
                style={{ boxShadow: '4px 4px 8px #bec3c9, -4px -4px 8px #ffffff', animationDelay: '0.3s' }}>
                👨‍🏫 Teacher
              </div>
              <div className="px-4 py-2 rounded-xl bg-[#e0e5ec] text-secondary-600 text-sm font-medium animate-float"
                style={{ boxShadow: '4px 4px 8px #bec3c9, -4px -4px 8px #ffffff', animationDelay: '0.5s' }}>
                👨‍👩‍👧 Parent
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Neumorphic Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-[#e0e5ec] overflow-y-auto">
        <div className="w-full max-w-md my-8">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-6">
            <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-[#e0e5ec] mb-4"
              style={{ boxShadow: '8px 8px 16px #bec3c9, -8px -8px 16px #ffffff' }}>
              <GraduationCap className="w-10 h-10 text-accent-600" />
            </div>
            <h1 className="text-2xl font-bold text-secondary-800">Clevers Origin</h1>
          </div>

          {/* Neumorphic Card */}
          <div className="p-8 rounded-3xl bg-[#e0e5ec]"
            style={{ boxShadow: '20px 20px 60px #bec3c9, -20px -20px 60px #ffffff' }}>
            
            {/* Header */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#e0e5ec] mb-4"
                style={{ boxShadow: '8px 8px 16px #bec3c9, -8px -8px 16px #ffffff' }}>
                <User className="w-8 h-8 text-accent-600" />
              </div>
              <h2 className="text-2xl font-bold text-secondary-800">Create Account</h2>
              <p className="text-secondary-500 mt-1">Fill in your details to get started</p>
            </div>

            {error && (
              <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm"
                style={{ boxShadow: 'inset 4px 4px 8px #d4a5a5, inset -4px -4px 8px #ffe5e5' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-[#e0e5ec] text-secondary-800 placeholder-secondary-400 outline-none transition-all duration-300 focus:ring-2 focus:ring-accent-400"
                    style={{ boxShadow: 'inset 5px 5px 10px #bec3c9, inset -5px -5px 10px #ffffff' }}
                    placeholder="John"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-[#e0e5ec] text-secondary-800 placeholder-secondary-400 outline-none transition-all duration-300 focus:ring-2 focus:ring-accent-400"
                    style={{ boxShadow: 'inset 5px 5px 10px #bec3c9, inset -5px -5px 10px #ffffff' }}
                    placeholder="Doe"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Email Address</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg bg-[#e0e5ec] flex items-center justify-center"
                    style={{ boxShadow: '3px 3px 6px #bec3c9, -3px -3px 6px #ffffff' }}>
                    <Mail className="w-4 h-4 text-accent-500" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-14 pr-4 py-3 rounded-xl bg-[#e0e5ec] text-secondary-800 placeholder-secondary-400 outline-none transition-all duration-300 focus:ring-2 focus:ring-accent-400"
                    style={{ boxShadow: 'inset 5px 5px 10px #bec3c9, inset -5px -5px 10px #ffffff' }}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              {/* Role */}
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">I am a...</label>
                
                {/* Main Roles: Parent, Student, Teacher */}
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {[
                    { value: 'parent', label: 'Parent', icon: '👨‍👩‍👧' },
                    { value: 'student', label: 'Student', icon: '🎓' },
                    { value: 'teacher', label: 'Teacher', icon: '👨‍🏫' },
                  ].map((role) => (
                    <button
                      key={role.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, role: role.value })}
                      className={`py-3 px-3 rounded-xl text-sm font-medium transition-all duration-300 flex flex-col items-center gap-1 ${
                        formData.role === role.value
                          ? 'bg-gradient-to-r from-accent-500 to-accent-600 text-white'
                          : 'bg-[#e0e5ec] text-secondary-600 hover:text-secondary-800'
                      }`}
                      style={{
                        boxShadow: formData.role === role.value
                          ? '4px 4px 8px #bec3c9, -4px -4px 8px #ffffff'
                          : 'inset 3px 3px 6px #bec3c9, inset -3px -3px 6px #ffffff'
                      }}
                    >
                      <span className="text-lg">{role.icon}</span>
                      {role.label}
                    </button>
                  ))}
                </div>

                {/* Teacher Sub-role: Class Teacher */}
                {(formData.role === 'teacher' || formData.role === 'class_teacher') && (
                  <div className="mb-3 p-3 rounded-xl" style={{ boxShadow: 'inset 3px 3px 6px #bec3c9, inset -3px -3px 6px #ffffff' }}>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.role === 'class_teacher'}
                        onChange={(e) => setFormData({ ...formData, role: e.target.checked ? 'class_teacher' : 'teacher' })}
                        className="w-4 h-4 rounded accent-accent-500"
                      />
                      <span className="text-sm text-secondary-700">I am a Class Teacher</span>
                    </label>
                  </div>
                )}

                {/* Admin Section */}
                <div className="border-t border-secondary-200 pt-3 mt-3">
                  <p className="text-xs text-secondary-500 mb-2">Administration Roles</p>
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    {[
                      { value: 'headteacher', label: 'Headteacher', icon: '🏫' },
                      { value: 'deputy_headteacher', label: 'Deputy Headteacher', icon: '👔' },
                    ].map((role) => (
                      <button
                        key={role.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, role: role.value })}
                        className={`py-2 px-3 rounded-xl text-xs font-medium transition-all duration-300 flex items-center justify-center gap-1 ${
                          formData.role === role.value
                            ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white'
                            : 'bg-[#e0e5ec] text-secondary-600 hover:text-secondary-800'
                        }`}
                        style={{
                          boxShadow: formData.role === role.value
                            ? '4px 4px 8px #bec3c9, -4px -4px 8px #ffffff'
                            : 'inset 3px 3px 6px #bec3c9, inset -3px -3px 6px #ffffff'
                        }}
                      >
                        <span>{role.icon}</span>
                        {role.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'dos', label: 'Dir. of Studies', icon: '📚' },
                      { value: 'bursar', label: 'Bursar', icon: '💰' },
                    ].map((role) => (
                      <button
                        key={role.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, role: role.value })}
                        className={`py-2 px-3 rounded-xl text-xs font-medium transition-all duration-300 flex items-center justify-center gap-1 ${
                          formData.role === role.value
                            ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white'
                            : 'bg-[#e0e5ec] text-secondary-600 hover:text-secondary-800'
                        }`}
                        style={{
                          boxShadow: formData.role === role.value
                            ? '4px 4px 8px #bec3c9, -4px -4px 8px #ffffff'
                            : 'inset 3px 3px 6px #bec3c9, inset -3px -3px 6px #ffffff'
                        }}
                      >
                        <span>{role.icon}</span>
                        {role.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Password</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg bg-[#e0e5ec] flex items-center justify-center"
                    style={{ boxShadow: '3px 3px 6px #bec3c9, -3px -3px 6px #ffffff' }}>
                    <Lock className="w-4 h-4 text-accent-500" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-14 pr-12 py-3 rounded-xl bg-[#e0e5ec] text-secondary-800 placeholder-secondary-400 outline-none transition-all duration-300 focus:ring-2 focus:ring-accent-400"
                    style={{ boxShadow: 'inset 5px 5px 10px #bec3c9, inset -5px -5px 10px #ffffff' }}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg bg-[#e0e5ec] flex items-center justify-center transition-all hover:scale-105"
                    style={{ boxShadow: '3px 3px 6px #bec3c9, -3px -3px 6px #ffffff' }}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4 text-secondary-500" /> : <Eye className="w-4 h-4 text-secondary-500" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Confirm Password</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg bg-[#e0e5ec] flex items-center justify-center"
                    style={{ boxShadow: '3px 3px 6px #bec3c9, -3px -3px 6px #ffffff' }}>
                    <Lock className="w-4 h-4 text-accent-500" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full pl-14 pr-4 py-3 rounded-xl bg-[#e0e5ec] text-secondary-800 placeholder-secondary-400 outline-none transition-all duration-300 focus:ring-2 focus:ring-accent-400"
                    style={{ boxShadow: 'inset 5px 5px 10px #bec3c9, inset -5px -5px 10px #ffffff' }}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-accent-500 to-accent-600 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
                style={{ boxShadow: '8px 8px 16px #bec3c9, -8px -8px 16px #ffffff' }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-secondary-500">
                Already have an account?{' '}
                <Link to="/login" className="text-accent-600 hover:text-accent-700 font-semibold transition-colors">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CSS for animations */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes wave {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(20deg); }
          75% { transform: rotate(-10deg); }
        }
        @keyframes swing {
          0%, 100% { transform: rotate(-5deg); }
          50% { transform: rotate(15deg); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-wave {
          animation: wave 1s ease-in-out infinite;
        }
        .animate-swing {
          animation: swing 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default Register;
