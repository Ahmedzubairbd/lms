import { useState, useEffect } from 'react';
import api from '../utils/api';
import {
  BarChart3,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  TrendingUp,
  PieChart,
  Award,
  Target,
} from 'lucide-react';

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [attendanceData, setAttendanceData] = useState([]);
  const [gradeData, setGradeData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Neumorphic styles
  const neumorphicBase = { background: '#e0e5ec' };
  const neumorphicRaised = { boxShadow: '12px 12px 24px #bec3c9, -12px -12px 24px #ffffff', backgroundColor: '#e0e5ec' };
  const neumorphicPressed = { boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff', backgroundColor: '#e0e5ec' };
  const neumorphicInset = { boxShadow: 'inset 4px 4px 8px #bec3c9, inset -4px -4px 8px #ffffff', backgroundColor: '#e0e5ec' };

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const [dashboardRes, attendanceRes, gradeRes] = await Promise.all([
        api.get('/reports/dashboard'),
        api.get('/reports/attendance'),
        api.get('/reports/grades'),
      ]);
      
      setStats(dashboardRes.data.data);
      setAttendanceData(attendanceRes.data.data.chartData || []);
      setGradeData(gradeRes.data.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen -m-6 p-6 flex items-center justify-center" style={neumorphicBase}>
        <div className="w-20 h-20 rounded-full flex items-center justify-center" style={neumorphicRaised}>
          <div className="w-12 h-12 rounded-full border-4 border-teal-200 animate-spin border-t-teal-500"></div>
        </div>
      </div>
    );
  }

  const overview = stats?.overview || {};
  const distribution = gradeData?.distribution || {};

  return (
    <div className="min-h-screen -m-6 p-6 space-y-6" style={neumorphicBase}>
      {/* Neumorphic Page Header */}
      <div className="rounded-3xl p-8" style={neumorphicRaised}>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={neumorphicInset}>
            <BarChart3 className="w-7 h-7 text-teal-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-700">Reports & Analytics</h1>
            <p className="text-gray-500 mt-1">View school performance metrics and insights</p>
          </div>
        </div>
      </div>

      {/* Neumorphic Tabs */}
      <div className="flex gap-2 p-2 rounded-2xl" style={neumorphicRaised}>
        {['overview', 'attendance', 'grades'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="flex-1 px-6 py-3 font-semibold capitalize rounded-xl transition-all duration-300"
            style={activeTab === tab ? { ...neumorphicPressed, color: '#0d9488' } : { color: '#6b7280' }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Stats Cards Grid */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={Users}
              label="Total Students"
              value={overview.totalStudents || 0}
              subtext={`${overview.activeStudents || 0} active`}
              color="teal"
              neumorphicRaised={neumorphicRaised}
              neumorphicInset={neumorphicInset}
            />
            <StatCard
              icon={GraduationCap}
              label="Total Teachers"
              value={overview.totalTeachers || 0}
              color="indigo"
              neumorphicRaised={neumorphicRaised}
              neumorphicInset={neumorphicInset}
            />
            <StatCard
              icon={BookOpen}
              label="Active Classes"
              value={overview.totalClasses || 0}
              color="purple"
              neumorphicRaised={neumorphicRaised}
              neumorphicInset={neumorphicInset}
            />
            <StatCard
              icon={TrendingUp}
              label="Attendance Rate"
              value={`${overview.attendanceRate || 0}%`}
              subtext="Last 7 days"
              color="emerald"
              neumorphicRaised={neumorphicRaised}
              neumorphicInset={neumorphicInset}
            />
          </div>

          {/* Quick Insights Cards */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Attendance Summary Card */}
            <div className="rounded-3xl p-6" style={neumorphicRaised}>
              <h3 className="text-lg font-bold text-gray-700 mb-5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={neumorphicInset}>
                  <Calendar className="w-5 h-5 text-emerald-500" />
                </div>
                Attendance Summary (7 Days)
              </h3>
              <div className="space-y-4">
                {Object.entries(stats?.attendanceStats || {}).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <span className="capitalize text-gray-600 font-medium">{status}</span>
                    <div className="flex items-center gap-4">
                      <div className="w-40 h-3 rounded-full overflow-hidden" style={neumorphicInset}>
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            status === 'present'
                              ? 'bg-emerald-500'
                              : status === 'absent'
                              ? 'bg-red-500'
                              : status === 'late'
                              ? 'bg-amber-500'
                              : 'bg-gray-400'
                          }`}
                          style={{
                            width: `${
                              (count /
                                Object.values(stats?.attendanceStats || {}).reduce((a, b) => a + b, 1)) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-bold text-gray-700 w-10 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Grade Distribution Card */}
            <div className="rounded-3xl p-6" style={neumorphicRaised}>
              <h3 className="text-lg font-bold text-gray-700 mb-5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={neumorphicInset}>
                  <PieChart className="w-5 h-5 text-teal-500" />
                </div>
                Grade Distribution
              </h3>
              <div className="space-y-4">
                {Object.entries(distribution).map(([grade, count]) => (
                  <div key={grade} className="flex items-center justify-between">
                    <span className="font-bold text-gray-700 flex items-center gap-2">
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                        grade === 'A' ? 'bg-emerald-500 text-white' :
                        grade === 'B' ? 'bg-teal-500 text-white' :
                        grade === 'C' ? 'bg-amber-500 text-white' :
                        grade === 'D' ? 'bg-orange-500 text-white' :
                        'bg-red-500 text-white'
                      }`}>
                        {grade}
                      </span>
                      Grade {grade}
                    </span>
                    <div className="flex items-center gap-4">
                      <div className="w-32 h-3 rounded-full overflow-hidden" style={neumorphicInset}>
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            grade === 'A'
                              ? 'bg-emerald-500'
                              : grade === 'B'
                              ? 'bg-teal-500'
                              : grade === 'C'
                              ? 'bg-amber-500'
                              : grade === 'D'
                              ? 'bg-orange-500'
                              : 'bg-red-500'
                          }`}
                          style={{
                            width: `${
                              (count / (gradeData?.totalGrades || 1)) * 100
                            }%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-bold text-gray-700 w-10 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
              {gradeData?.overallAverage && (
                <div className="mt-5 pt-5 border-t border-gray-300">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-medium">Overall Average</span>
                    <span className="text-3xl font-bold text-teal-600">
                      {gradeData.overallAverage}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Attendance Tab */}
      {activeTab === 'attendance' && (
        <div className="rounded-3xl p-6" style={neumorphicRaised}>
          <h3 className="text-lg font-bold text-gray-700 mb-6 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={neumorphicInset}>
              <BarChart3 className="w-5 h-5 text-teal-500" />
            </div>
            Daily Attendance Trend
          </h3>
          
          {attendanceData.length > 0 ? (
            <div className="overflow-x-auto rounded-2xl p-4" style={neumorphicInset}>
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="text-left py-4 px-4 text-sm font-bold text-gray-600 rounded-tl-xl" style={{ backgroundColor: '#d4d9e0' }}>Date</th>
                    <th className="text-center py-4 px-4 text-sm font-bold text-emerald-600" style={{ backgroundColor: '#d4d9e0' }}>Present</th>
                    <th className="text-center py-4 px-4 text-sm font-bold text-red-600" style={{ backgroundColor: '#d4d9e0' }}>Absent</th>
                    <th className="text-center py-4 px-4 text-sm font-bold text-amber-600" style={{ backgroundColor: '#d4d9e0' }}>Late</th>
                    <th className="text-center py-4 px-4 text-sm font-bold text-gray-600 rounded-tr-xl" style={{ backgroundColor: '#d4d9e0' }}>Excused</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceData.map((day, index) => (
                    <tr key={day.date} style={{ backgroundColor: index % 2 === 0 ? '#e0e5ec' : '#d8dde4' }}>
                      <td className="py-4 px-4 text-gray-700 font-medium">{new Date(day.date).toLocaleDateString()}</td>
                      <td className="py-4 px-4 text-center">
                        <span className="px-3 py-1.5 bg-emerald-500 text-white rounded-full text-sm font-bold">
                          {day.present || 0}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className="px-3 py-1.5 bg-red-500 text-white rounded-full text-sm font-bold">
                          {day.absent || 0}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className="px-3 py-1.5 bg-amber-500 text-white rounded-full text-sm font-bold">
                          {day.late || 0}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className="px-3 py-1.5 bg-gray-400 text-white rounded-full text-sm font-bold">
                          {day.excused || 0}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center" style={neumorphicInset}>
                <Calendar className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-600 mb-2">No Data Available</h3>
              <p className="text-gray-500">Attendance data will appear here once recorded.</p>
            </div>
          )}
        </div>
      )}

      {/* Grades Tab */}
      {activeTab === 'grades' && (
        <div className="space-y-6">
          {/* Summary Stats */}
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="rounded-3xl p-6 text-center" style={neumorphicRaised}>
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={neumorphicInset}>
                <Target className="w-7 h-7 text-blue-500" />
              </div>
              <p className="text-gray-500 text-sm font-medium mb-1">Total Grades Recorded</p>
              <p className="text-4xl font-bold text-gray-700">{gradeData?.totalGrades || 0}</p>
            </div>
            <div className="rounded-3xl p-6 text-center" style={neumorphicRaised}>
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={neumorphicInset}>
                <TrendingUp className="w-7 h-7 text-teal-500" />
              </div>
              <p className="text-gray-500 text-sm font-medium mb-1">Overall Average</p>
              <p className="text-4xl font-bold text-teal-600">{gradeData?.overallAverage || 0}%</p>
            </div>
            <div className="rounded-3xl p-6 text-center" style={neumorphicRaised}>
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={neumorphicInset}>
                <BookOpen className="w-7 h-7 text-purple-500" />
              </div>
              <p className="text-gray-500 text-sm font-medium mb-1">Subjects Tracked</p>
              <p className="text-4xl font-bold text-gray-700">{gradeData?.averagesBySubject?.length || 0}</p>
            </div>
          </div>

          {/* Subject Performance Card */}
          <div className="rounded-3xl p-6" style={neumorphicRaised}>
            <h3 className="text-lg font-bold text-gray-700 mb-6 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={neumorphicInset}>
                <Award className="w-5 h-5 text-purple-500" />
              </div>
              Average by Subject
            </h3>
            {gradeData?.averagesBySubject?.length > 0 ? (
              <div className="space-y-5">
                {gradeData.averagesBySubject.map((item) => (
                  <div key={item.subject} className="flex items-center gap-4">
                    <span className="w-36 text-gray-700 font-medium truncate">{item.subject}</span>
                    <div className="flex-1 h-5 rounded-full overflow-hidden" style={neumorphicInset}>
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          parseFloat(item.average) >= 80
                            ? 'bg-emerald-500'
                            : parseFloat(item.average) >= 60
                            ? 'bg-teal-500'
                            : 'bg-amber-500'
                        }`}
                        style={{ width: `${item.average}%` }}
                      />
                    </div>
                    <span className={`w-20 text-right text-lg font-bold ${
                      parseFloat(item.average) >= 80
                        ? 'text-emerald-600'
                        : parseFloat(item.average) >= 60
                        ? 'text-teal-600'
                        : 'text-amber-600'
                    }`}>
                      {item.average}%
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center" style={neumorphicInset}>
                  <BarChart3 className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-bold text-gray-600 mb-2">No Grade Data</h3>
                <p className="text-gray-500">Grade statistics will appear here once grades are recorded.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Neumorphic Stat Card Component
const StatCard = ({ icon: Icon, label, value, subtext, color, neumorphicRaised, neumorphicInset }) => {
  const colorClasses = {
    teal: 'text-teal-500',
    indigo: 'text-indigo-500',
    purple: 'text-purple-500',
    emerald: 'text-emerald-500',
  };

  return (
    <div className="rounded-3xl p-5" style={neumorphicRaised}>
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={neumorphicInset}>
          <Icon className={`w-7 h-7 ${colorClasses[color]}`} />
        </div>
        <div>
          <p className="text-sm text-gray-500 font-medium">{label}</p>
          <p className="text-2xl font-bold text-gray-700">{value}</p>
          {subtext && <p className="text-xs text-gray-400 mt-0.5">{subtext}</p>}
        </div>
      </div>
    </div>
  );
};

export default Reports;
