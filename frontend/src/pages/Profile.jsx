import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { User, Mail, Phone, MapPin, Calendar, Briefcase, GraduationCap, Users, Shield, Edit2, Save, X, Star } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();
  const role = user?.role?.name;
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    address: '',
  });

  // Neumorphic styles
  const neumorphicBase = { background: '#e0e5ec' };
  const neumorphicRaised = { boxShadow: '12px 12px 24px #bec3c9, -12px -12px 24px #ffffff' };
  const neumorphicPressed = { boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff' };
  const neumorphicInset = { boxShadow: 'inset 4px 4px 8px #bec3c9, inset -4px -4px 8px #ffffff' };

  useEffect(() => {
    fetchProfileData();
  }, [role]);

  const fetchProfileData = async () => {
    try {
      let response;
      if (role === 'student') {
        response = await api.get('/students/my-profile');
      } else if (role === 'teacher') {
        response = await api.get('/teachers/my-profile');
      } else if (role === 'parent') {
        response = await api.get('/parents/my-children');
      }
      setProfileData(response?.data?.data || null);
      setFormData({
        phone: user?.phone || '',
        address: user?.address || '',
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      await api.put('/users/profile', formData);
      setEditing(false);
      // Update would typically refresh user context
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const getRoleBadgeColor = () => {
    switch (role) {
      case 'admin': return 'bg-gradient-to-r from-accent-500 to-accent-600 text-white';
      case 'teacher': return 'bg-gradient-to-r from-secondary-600 to-secondary-700 text-white';
      case 'student': return 'bg-gradient-to-r from-primary-400 to-primary-500 text-secondary-900';
      case 'parent': return 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white';
      default: return 'bg-slate-500 text-white';
    }
  };

  const getRoleIcon = () => {
    switch (role) {
      case 'admin': return Shield;
      case 'teacher': return Briefcase;
      case 'student': return GraduationCap;
      case 'parent': return Users;
      default: return User;
    }
  };

  const RoleIcon = getRoleIcon();

  return (
    <div className="min-h-screen -m-6 p-6" style={neumorphicBase}>
      <div className="space-y-6">
        {/* Neumorphic Page Header */}
        <div className="rounded-3xl p-8" style={neumorphicRaised}>
          <div className="flex items-center gap-5">
            <div 
              className="w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br from-cyan-400 to-cyan-600"
              style={neumorphicRaised}
            >
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Account Settings</p>
              <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>
              <p className="text-gray-500 mt-1">View and manage your account information</p>
            </div>
          </div>
        </div>

        {/* Profile Header Card - Neumorphic Version */}
        <div className="max-w-3xl rounded-2xl overflow-hidden" style={neumorphicRaised}>
          {/* Card Header Gradient */}
          <div className="h-24 bg-gradient-to-r from-cyan-400 via-cyan-500 to-teal-500"></div>
          
          <div className="p-6 pt-0 -mt-12">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              {/* Avatar */}
              <div className="relative">
                <div 
                  className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cyan-400 via-teal-500 to-cyan-600 p-1"
                  style={neumorphicRaised}
                >
                  <div className="w-full h-full rounded-xl bg-gray-800 flex items-center justify-center text-cyan-400 text-2xl font-bold">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </div>
                </div>
                <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full flex items-center justify-center border-3 border-[#e0e5ec]">
                  <Star className="w-4 h-4 text-white fill-current" />
                </div>
              </div>
              
              <div className="flex-1 pt-4 sm:pt-12">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold text-gray-800">
                    {user?.firstName} {user?.lastName}
                  </h2>
                  <span className={`px-4 py-1.5 rounded-full text-sm font-semibold capitalize flex items-center gap-1.5 ${getRoleBadgeColor()}`}>
                    <RoleIcon className="w-4 h-4" />
                    {role}
                  </span>
                </div>
                <p className="text-gray-600 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-cyan-500" />
                  {user?.email}
                </p>
                <p className="text-sm text-gray-400 mt-2 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-teal-400" />
                  Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString('en-US', { 
                    month: 'long', 
                    year: 'numeric' 
                  })}
                </p>
              </div>
              
              <button
                onClick={() => setEditing(!editing)}
                className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 flex items-center gap-2 ${
                  editing 
                    ? 'text-gray-600' 
                    : 'text-white bg-gradient-to-r from-cyan-500 to-cyan-600'
                }`}
                style={neumorphicRaised}
              >
                {editing ? <X className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
                {editing ? 'Cancel' : 'Edit Profile'}
              </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-3xl">
        {/* Contact Information - Neumorphic Card */}
        <div className="rounded-2xl p-6" style={neumorphicRaised}>
          <h3 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center shadow-md">
              <Mail className="w-5 h-5 text-white" />
            </div>
            Contact Information
          </h3>
          <div className="space-y-4">
            {/* Email field */}
            <div className="flex items-center gap-4 p-4 rounded-xl" style={neumorphicInset}>
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-400 to-blue-500 flex items-center justify-center shadow-sm">
                <Mail className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Email</p>
                <p className="font-semibold text-gray-800">{user?.email}</p>
              </div>
            </div>
            
            {/* Phone field */}
            <div className="flex items-center gap-4 p-4 rounded-xl" style={neumorphicInset}>
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-500 flex items-center justify-center shadow-sm">
                <Phone className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Phone</p>
                {editing ? (
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 mt-1 rounded-lg outline-none text-gray-700"
                    style={{ ...neumorphicInset, background: '#e0e5ec' }}
                    placeholder="Enter phone number"
                  />
                ) : (
                  <p className="font-semibold text-gray-800">{user?.phone || 'Not set'}</p>
                )}
              </div>
            </div>

            {/* Address field */}
            <div className="flex items-start gap-4 p-4 rounded-xl" style={neumorphicInset}>
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-400 to-purple-500 flex items-center justify-center shadow-sm mt-1">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Address</p>
                {editing ? (
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3 py-2 mt-1 rounded-lg outline-none text-gray-700 resize-none"
                    style={{ ...neumorphicInset, background: '#e0e5ec' }}
                    rows="2"
                    placeholder="Enter address"
                  />
                ) : (
                  <p className="font-semibold text-gray-800">{user?.address || 'Not set'}</p>
                )}
              </div>
            </div>

            {editing && (
              <button 
                onClick={handleSave} 
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 text-white font-semibold transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2"
                style={neumorphicRaised}
              >
                <Save className="w-5 h-5" />
                Save Changes
              </button>
            )}
          </div>
        </div>

        {/* Role-Specific Information - Neumorphic Card */}
        <div className="rounded-2xl p-6" style={neumorphicRaised}>
          <h3 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center shadow-md">
              <RoleIcon className="w-5 h-5 text-white" />
            </div>
            {role === 'student' && 'Academic Information'}
            {role === 'teacher' && 'Employment Details'}
            {role === 'parent' && 'My Children'}
            {role === 'admin' && 'Admin Information'}
          </h3>
        
        {loading ? (
          <div className="space-y-4">
            <div className="h-16 rounded-xl animate-pulse" style={neumorphicInset}></div>
            <div className="h-16 rounded-xl animate-pulse" style={neumorphicInset}></div>
            <div className="h-16 rounded-xl animate-pulse" style={neumorphicInset}></div>
          </div>
        ) : (
          <div className="space-y-4">
            {role === 'student' && profileData && (
              <>
                <div className="p-4 rounded-xl" style={neumorphicInset}>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Student ID</p>
                  <p className="font-bold text-gray-800 text-lg">{profileData.studentId}</p>
                </div>
                <div className="p-4 rounded-xl" style={neumorphicInset}>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Class</p>
                  <p className="font-bold text-gray-800 text-lg">
                    {profileData.enrolledClasses?.[0]?.name || 'Not enrolled'}
                  </p>
                </div>
                <div className="p-4 rounded-xl" style={neumorphicInset}>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Status</p>
                  <span className={`inline-flex px-3 py-1.5 mt-1 rounded-full text-sm font-semibold ${
                    profileData.status === 'active' 
                      ? 'bg-emerald-100 text-emerald-700' 
                      : 'bg-gray-200 text-gray-700'
                  }`}>
                    {profileData.status}
                  </span>
                </div>
              </>
            )}

            {role === 'teacher' && profileData && (
              <>
                <div className="p-4 rounded-xl" style={neumorphicInset}>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Employee ID</p>
                  <p className="font-bold text-gray-800 text-lg">{profileData.employeeId}</p>
                </div>
                <div className="p-4 rounded-xl" style={neumorphicInset}>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Department</p>
                  <p className="font-bold text-gray-800 text-lg">{profileData.department || 'Not assigned'}</p>
                </div>
                <div className="p-4 rounded-xl" style={neumorphicInset}>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Subjects</p>
                  <div className="flex flex-wrap gap-2">
                    {profileData.subjects?.length > 0 ? (
                      profileData.subjects.map((s) => (
                        <span key={s.id} className="px-3 py-1.5 bg-gradient-to-r from-cyan-400 to-cyan-500 text-white rounded-full text-sm font-semibold shadow-sm">
                          {s.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-500 italic">No subjects assigned</span>
                    )}
                  </div>
                </div>
              </>
            )}

            {role === 'parent' && profileData && (
              <>
                {profileData.children?.length > 0 ? (
                  profileData.children.map((child) => (
                    <div key={child.id} className="p-4 rounded-xl transition-all hover:scale-[1.02]" style={neumorphicInset}>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center shadow-lg">
                          <GraduationCap className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="font-bold text-gray-800 text-lg">
                            {child.firstName} {child.lastName}
                          </p>
                          <p className="text-sm text-gray-500">
                            {child.class?.name || 'No class'} • ID: {child.studentId}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No children linked to your account</p>
                  </div>
                )}
              </>
            )}

            {role === 'admin' && (
              <>
                <div className="p-4 rounded-xl" style={neumorphicInset}>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Access Level</p>
                  <p className="font-bold text-gray-800 text-lg flex items-center gap-2">
                    <Shield className="w-5 h-5 text-teal-500" />
                    Full Administrative Access
                  </p>
                </div>
                <div className="p-4 rounded-xl" style={neumorphicInset}>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Permissions</p>
                  <div className="flex flex-wrap gap-2">
                    {['Users', 'Students', 'Teachers', 'Classes', 'Reports'].map((p) => (
                      <span key={p} className="px-3 py-1.5 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-full text-sm font-semibold shadow-sm">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
        </div>
      </div>
    </div>
    </div>
  );
};

export default Profile;
