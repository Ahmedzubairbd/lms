import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Mail, Lock, Loader2, Eye, EyeOff, BookOpen } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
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
          <div className="absolute top-20 left-20 w-32 h-32 bg-primary-300/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-32 right-20 w-40 h-40 bg-accent-300/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-secondary-300/20 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
        </div>

        {/* Animated Character Section */}
        <div className="relative z-10 text-center">
          {/* Animated Student Character */}
          <div className="relative mb-8">
            {/* Character body */}
            <div className="relative inline-block animate-float">
              {/* Shadow */}
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-24 h-4 bg-secondary-400/30 rounded-full blur-sm animate-pulse"></div>
              
              {/* Character container */}
              <div className="relative">
                {/* Head */}
                <div className="w-28 h-28 mx-auto rounded-full bg-gradient-to-br from-amber-200 to-amber-300 relative shadow-lg"
                  style={{ boxShadow: '8px 8px 16px #bec3c9, -8px -8px 16px #ffffff' }}>
                  {/* Hair */}
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-32 h-16 bg-secondary-800 rounded-t-full"></div>
                  {/* Eyes */}
                  <div className="absolute top-12 left-6 w-4 h-5 bg-secondary-900 rounded-full">
                    <div className="absolute top-1 left-1 w-1.5 h-1.5 bg-white rounded-full"></div>
                  </div>
                  <div className="absolute top-12 right-6 w-4 h-5 bg-secondary-900 rounded-full">
                    <div className="absolute top-1 left-1 w-1.5 h-1.5 bg-white rounded-full"></div>
                  </div>
                  {/* Blush */}
                  <div className="absolute top-16 left-3 w-4 h-2 bg-pink-300/50 rounded-full"></div>
                  <div className="absolute top-16 right-3 w-4 h-2 bg-pink-300/50 rounded-full"></div>
                  {/* Smile */}
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-8 h-4 border-b-4 border-secondary-700 rounded-b-full"></div>
                </div>

                {/* Body */}
                <div className="w-36 h-32 mx-auto -mt-4 bg-gradient-to-b from-primary-500 to-primary-600 rounded-t-3xl relative"
                  style={{ boxShadow: '8px 8px 16px #bec3c9, -8px -8px 16px #ffffff' }}>
                  {/* Collar */}
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 w-8 h-4 bg-white rounded-b-lg"></div>
                  {/* Arms */}
                  <div className="absolute top-8 -left-6 w-8 h-20 bg-gradient-to-b from-primary-500 to-primary-600 rounded-full transform rotate-12 animate-wave origin-top"
                    style={{ animationDuration: '1.5s' }}></div>
                  <div className="absolute top-8 -right-3 w-8 h-20 bg-gradient-to-b from-primary-500 to-primary-600 rounded-full transform -rotate-45">
                    {/* Hand holding book */}
                    <div className="absolute bottom-0 right-0 w-10 h-8 bg-amber-200 rounded-lg flex items-center justify-center transform rotate-12">
                      <BookOpen className="w-6 h-6 text-secondary-700" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Welcome text with animation */}
          <div className="space-y-4">
            <div className="inline-block px-6 py-3 rounded-2xl bg-[#e0e5ec]"
              style={{ boxShadow: '8px 8px 16px #bec3c9, -8px -8px 16px #ffffff' }}>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 via-accent-600 to-secondary-600 bg-clip-text text-transparent animate-pulse">
                Welcome to
              </h1>
            </div>
            <h2 className="text-5xl font-extrabold text-secondary-800 tracking-tight">
              Clevers <span className="text-primary-600">Origin</span>
            </h2>
            <p className="text-secondary-500 text-lg max-w-sm mx-auto mt-4">
              Your journey to excellence starts here ✨
            </p>

            {/* Floating badges */}
            <div className="flex justify-center gap-4 mt-6">
              <div className="px-4 py-2 rounded-xl bg-[#e0e5ec] text-secondary-600 text-sm font-medium animate-float"
                style={{ boxShadow: '4px 4px 8px #bec3c9, -4px -4px 8px #ffffff', animationDelay: '0.2s' }}>
                📚 Learn
              </div>
              <div className="px-4 py-2 rounded-xl bg-[#e0e5ec] text-secondary-600 text-sm font-medium animate-float"
                style={{ boxShadow: '4px 4px 8px #bec3c9, -4px -4px 8px #ffffff', animationDelay: '0.4s' }}>
                🎯 Grow
              </div>
              <div className="px-4 py-2 rounded-xl bg-[#e0e5ec] text-secondary-600 text-sm font-medium animate-float"
                style={{ boxShadow: '4px 4px 8px #bec3c9, -4px -4px 8px #ffffff', animationDelay: '0.6s' }}>
                🌟 Excel
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Neumorphic Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-[#e0e5ec]">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-[#e0e5ec] mb-4"
              style={{ boxShadow: '8px 8px 16px #bec3c9, -8px -8px 16px #ffffff' }}>
              <GraduationCap className="w-10 h-10 text-primary-600" />
            </div>
            <h1 className="text-2xl font-bold text-secondary-800">Clevers Origin</h1>
          </div>

          {/* Neumorphic Card */}
          <div className="p-8 rounded-3xl bg-[#e0e5ec]"
            style={{ boxShadow: '20px 20px 60px #bec3c9, -20px -20px 60px #ffffff' }}>
            
            {/* Logo inside form */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#e0e5ec] mb-4"
                style={{ boxShadow: '8px 8px 16px #bec3c9, -8px -8px 16px #ffffff' }}>
                <GraduationCap className="w-8 h-8 text-primary-600" />
              </div>
              <h2 className="text-2xl font-bold text-secondary-800">Welcome back</h2>
              <p className="text-secondary-500 mt-1">Sign in to continue your journey</p>
            </div>

            {error && (
              <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm"
                style={{ boxShadow: 'inset 4px 4px 8px #d4a5a5, inset -4px -4px 8px #ffe5e5' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Email Address</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-[#e0e5ec] flex items-center justify-center"
                    style={{ boxShadow: '4px 4px 8px #bec3c9, -4px -4px 8px #ffffff' }}>
                    <Mail className="w-5 h-5 text-primary-500" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-16 pr-4 py-4 rounded-xl bg-[#e0e5ec] text-secondary-800 placeholder-secondary-400 outline-none transition-all duration-300 focus:ring-2 focus:ring-primary-400"
                    style={{ boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff' }}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Password</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-[#e0e5ec] flex items-center justify-center"
                    style={{ boxShadow: '4px 4px 8px #bec3c9, -4px -4px 8px #ffffff' }}>
                    <Lock className="w-5 h-5 text-primary-500" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-16 pr-14 py-4 rounded-xl bg-[#e0e5ec] text-secondary-800 placeholder-secondary-400 outline-none transition-all duration-300 focus:ring-2 focus:ring-primary-400"
                    style={{ boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff' }}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-[#e0e5ec] flex items-center justify-center transition-all hover:scale-105"
                    style={{ boxShadow: '4px 4px 8px #bec3c9, -4px -4px 8px #ffffff' }}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5 text-secondary-500" /> : <Eye className="w-5 h-5 text-secondary-500" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                style={{ boxShadow: '8px 8px 16px #bec3c9, -8px -8px 16px #ffffff' }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-secondary-500">
                Don't have an account?{' '}
                <Link to="/register" className="text-primary-600 hover:text-primary-700 font-semibold transition-colors">
                  Sign up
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
          0%, 100% { transform: rotate(12deg); }
          50% { transform: rotate(-5deg); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-wave {
          animation: wave 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default Login;
