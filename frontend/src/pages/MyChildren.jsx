import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  Users,
  Loader2,
  Calendar,
  BookOpen,
  TrendingUp,
  ClipboardCheck,
  Heart,
  Award,
  Star,
} from 'lucide-react';

// Neumorphism style objects
const neumorphicBase = { backgroundColor: '#e0e5ec', minHeight: '100vh' };
const neumorphicRaised = { backgroundColor: '#e0e5ec', boxShadow: '20px 20px 60px #bec3c9, -20px -20px 60px #ffffff' };
const neumorphicPressed = { backgroundColor: '#e0e5ec', boxShadow: 'inset 8px 8px 16px #bec3c9, inset -8px -8px 16px #ffffff' };
const neumorphicInset = { boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff' };

const MyChildren = () => {
  const { user } = useAuth();
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedChild, setSelectedChild] = useState(null);
  const [childDetails, setChildDetails] = useState(null);

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      const response = await api.get('/parents/my-children');
      setChildren(response.data.data.children || []);
      if (response.data.data.children?.length > 0) {
        setSelectedChild(response.data.data.children[0]);
      }
    } catch (error) {
      console.error('Error fetching children:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedChild) {
      fetchChildDetails(selectedChild.id);
    }
  }, [selectedChild]);

  const fetchChildDetails = async (studentId) => {
    try {
      const response = await api.get(`/parents/child/${studentId}`);
      setChildDetails(response.data.data);
    } catch (error) {
      console.error('Error fetching child details:', error);
    }
  };

  if (loading) {
    return (
      <div className="p-8" style={neumorphicBase}>
        <div className="flex items-center justify-center h-64">
          <div className="p-8 rounded-3xl" style={neumorphicRaised}>
            <div className="relative">
              <div className="w-16 h-16 rounded-full flex items-center justify-center" style={neumorphicInset}>
                <Loader2 className="w-8 h-8 animate-spin text-pink-500" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (children.length === 0) {
    return (
      <div className="p-8 space-y-6" style={neumorphicBase}>
        {/* Neumorphic Page Header */}
        <div className="rounded-3xl p-8" style={neumorphicRaised}>
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl" style={neumorphicInset}>
              <Heart className="w-8 h-8 text-pink-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-700">My Children</h1>
              <p className="text-gray-500 mt-1">View your children's academic information</p>
            </div>
          </div>
        </div>
        
        <div className="rounded-3xl p-12 text-center" style={neumorphicRaised}>
          <div className="w-24 h-24 mx-auto mb-6 rounded-2xl flex items-center justify-center" style={neumorphicInset}>
            <Users className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-700 mb-2">No Children Linked</h3>
          <p className="text-gray-500 max-w-md mx-auto">
            Please contact the school administrator to link your children to your account.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6" style={neumorphicBase}>
      {/* Neumorphic Page Header */}
      <div className="rounded-3xl p-8" style={neumorphicRaised}>
        <div className="flex items-center gap-4">
          <div className="p-4 rounded-2xl" style={neumorphicInset}>
            <Heart className="w-8 h-8 text-pink-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-700">My Children</h1>
            <p className="text-gray-500 mt-1">View your children's academic information</p>
          </div>
        </div>
      </div>

      {/* Children Selector - Neumorphic */}
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {children.map((child) => (
          <button
            key={child.id}
            onClick={() => setSelectedChild(child)}
            className="flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 whitespace-nowrap"
            style={selectedChild?.id === child.id ? neumorphicPressed : neumorphicRaised}
          >
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
                selectedChild?.id === child.id
                  ? 'bg-pink-500 text-white'
                  : 'bg-gray-300 text-gray-600'
              }`}
              style={neumorphicInset}
            >
              {child.user?.firstName?.[0]}
              {child.user?.lastName?.[0]}
            </div>
            <div className="text-left">
              <p className={`font-bold text-lg ${selectedChild?.id === child.id ? 'text-pink-600' : 'text-gray-700'}`}>
                {child.user?.firstName} {child.user?.lastName}
              </p>
              <p className="text-sm text-gray-500">
                {child.studentId}
              </p>
            </div>
          </button>
        ))}
      </div>

      {selectedChild && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Child Info Card - Neumorphic */}
          <div className="rounded-3xl overflow-hidden lg:col-span-1" style={neumorphicRaised}>
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="relative inline-block">
                  <div className="w-24 h-24 rounded-2xl flex items-center justify-center mx-auto" style={neumorphicInset}>
                    <span className="text-3xl font-bold text-pink-500">
                      {selectedChild.user?.firstName?.[0]}
                      {selectedChild.user?.lastName?.[0]}
                    </span>
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center border-3 border-white">
                    <Star className="w-4 h-4 text-white fill-current" />
                  </div>
                </div>
                <h2 className="text-xl font-bold text-gray-700 mt-4">
                  {selectedChild.user?.firstName} {selectedChild.user?.lastName}
                </h2>
                <p className="text-gray-500">{selectedChild.studentId}</p>
              </div>
              <div className="space-y-3">
                <InfoRow label="Email" value={selectedChild.user?.email} />
                <InfoRow label="Gender" value={selectedChild.gender} />
                <InfoRow label="Date of Birth" value={new Date(selectedChild.dateOfBirth).toLocaleDateString()} />
                <InfoRow label="Blood Group" value={selectedChild.bloodGroup || 'N/A'} />
                <InfoRow label="Status" value={selectedChild.status} badge />
              </div>
            </div>
          </div>

          {/* Quick Stats & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stats Cards */}
            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard
                icon={TrendingUp}
                label="Average Grade"
                value={childDetails?.gradeAverage ? `${childDetails.gradeAverage}%` : 'N/A'}
                color="pink"
              />
              <StatCard
                icon={ClipboardCheck}
                label="Attendance Rate"
                value={
                  childDetails?.attendanceSummary
                    ? `${(
                        ((childDetails.attendanceSummary.present || 0) /
                          (childDetails.totalClasses || 1)) *
                        100
                      ).toFixed(0)}%`
                    : 'N/A'
                }
                color="teal"
              />
              <StatCard
                icon={BookOpen}
                label="Classes Attended"
                value={childDetails?.totalClasses || 0}
                color="purple"
              />
            </div>

            {/* Recent Grades - Neumorphic */}
            <div className="rounded-3xl overflow-hidden" style={neumorphicRaised}>
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-700 mb-5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={neumorphicInset}>
                    <Award className="w-5 h-5 text-amber-500" />
                  </div>
                  Recent Grades
                </h3>
                {childDetails?.student?.grades?.length > 0 ? (
                  <div className="space-y-3">
                    {childDetails.student.grades.slice(0, 5).map((grade) => (
                      <div
                        key={grade.id}
                        className="flex items-center justify-between p-4 rounded-xl transition-all"
                        style={neumorphicInset}
                      >
                        <div>
                          <p className="font-semibold text-gray-700">{grade.subject?.name}</p>
                          <p className="text-sm text-gray-500">{grade.examType}</p>
                        </div>
                        <div
                          className={`px-4 py-1.5 rounded-full text-sm font-bold ${
                            grade.score >= 80
                              ? 'bg-emerald-500 text-white'
                              : grade.score >= 60
                              ? 'bg-amber-500 text-white'
                              : 'bg-red-500 text-white'
                          }`}
                        >
                          {grade.score}%
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 rounded-2xl" style={neumorphicInset}>
                    <Award className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500">No grades recorded yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Attendance Summary - Neumorphic */}
            <div className="rounded-3xl overflow-hidden" style={neumorphicRaised}>
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-700 mb-5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={neumorphicInset}>
                    <Calendar className="w-5 h-5 text-emerald-500" />
                  </div>
                  Attendance Summary
                </h3>
                {childDetails?.attendanceSummary ? (
                  <div className="grid grid-cols-4 gap-4">
                    <AttendanceStat
                      label="Present"
                      value={childDetails.attendanceSummary.present || 0}
                      color="emerald"
                    />
                    <AttendanceStat
                      label="Absent"
                      value={childDetails.attendanceSummary.absent || 0}
                      color="red"
                    />
                    <AttendanceStat
                      label="Late"
                      value={childDetails.attendanceSummary.late || 0}
                      color="amber"
                    />
                    <AttendanceStat
                      label="Excused"
                      value={childDetails.attendanceSummary.excused || 0}
                      color="gray"
                    />
                  </div>
                ) : (
                  <div className="text-center py-8 rounded-2xl" style={neumorphicInset}>
                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500">No attendance records yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Neumorphic Info Row Component
const InfoRow = ({ label, value, badge }) => (
  <div className="flex justify-between items-center py-3 px-4 rounded-xl" style={neumorphicInset}>
    <span className="text-gray-500 font-medium">{label}</span>
    {badge ? (
      <span
        className={`px-3 py-1 text-xs font-bold rounded-full ${
          value === 'active' 
            ? 'bg-emerald-500 text-white' 
            : 'bg-gray-400 text-white'
        }`}
      >
        {value}
      </span>
    ) : (
      <span className="font-semibold text-gray-700 capitalize">{value}</span>
    )}
  </div>
);

// Neumorphic Stat Card Component
const StatCard = ({ icon: Icon, label, value, color }) => {
  const iconColors = {
    pink: 'text-pink-500',
    teal: 'text-teal-500',
    purple: 'text-purple-500',
  };

  return (
    <div className="rounded-2xl overflow-hidden p-5 transition-all duration-300" style={neumorphicRaised}>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={neumorphicInset}>
          <Icon className={`w-6 h-6 ${iconColors[color]}`} />
        </div>
        <div>
          <p className="text-sm text-gray-500 font-medium">{label}</p>
          <p className="text-2xl font-bold text-gray-700">{value}</p>
        </div>
      </div>
    </div>
  );
};

// Neumorphic Attendance Stat Component
const AttendanceStat = ({ label, value, color }) => {
  const bgColors = {
    emerald: 'bg-emerald-500',
    red: 'bg-red-500',
    amber: 'bg-amber-500',
    gray: 'bg-gray-400',
  };

  return (
    <div className="text-center">
      <div 
        className="rounded-xl py-4" 
        style={neumorphicInset}
      >
        <span className={`text-2xl font-bold ${bgColors[color]} bg-clip-text text-transparent`} style={{ WebkitBackgroundClip: 'text', backgroundClip: 'text', color: color === 'emerald' ? '#10b981' : color === 'red' ? '#ef4444' : color === 'amber' ? '#f59e0b' : '#6b7280' }}>
          {value}
        </span>
      </div>
      <p className="text-sm font-medium text-gray-600 mt-2">{label}</p>
    </div>
  );
};

export default MyChildren;
