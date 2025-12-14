import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  ClipboardCheck, Users, Calendar, CheckCircle, XCircle, Clock, 
  AlertCircle, TrendingUp, Save
} from 'lucide-react';

const Attendance = () => {
  const { user } = useAuth();
  const role = user?.role?.name;
  
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [myAttendance, setMyAttendance] = useState(null);
  const [saving, setSaving] = useState(false);

  // Neumorphic styles
  const neumorphicBase = { background: '#e0e5ec' };
  const neumorphicRaised = { boxShadow: '12px 12px 24px #bec3c9, -12px -12px 24px #ffffff', backgroundColor: '#e0e5ec' };
  const neumorphicPressed = { boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff', backgroundColor: '#e0e5ec' };
  const neumorphicInset = { boxShadow: 'inset 4px 4px 8px #bec3c9, inset -4px -4px 8px #ffffff', backgroundColor: '#e0e5ec' };

  // Roles that can mark attendance
  const canMarkAttendance = ['admin', 'dos', 'class_teacher', 'teacher'].includes(role);

  useEffect(() => {
    if (role === 'student') {
      fetchMyAttendance();
    } else if (canMarkAttendance) {
      fetchClasses();
    }
  }, [role]);

  useEffect(() => {
    if (selectedClass && canMarkAttendance) {
      fetchStudentsForClass();
    }
  }, [selectedClass, selectedDate]);

  const fetchMyAttendance = async () => {
    try {
      const response = await api.get('/students/my-attendance');
      setMyAttendance(response.data.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      // Teachers and class teachers see their assigned classes, admins/DOS see all
      if (role === 'teacher' || role === 'class_teacher') {
        const response = await api.get('/teachers/my-classes');
        setClasses(response.data.data?.classes || []);
      } else {
        const response = await api.get('/classes');
        setClasses(response.data.data?.classes || []);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentsForClass = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/classes/${selectedClass}/students`);
      const studentList = response.data.data?.students || [];
      setStudents(studentList);
      
      const initialAttendance = {};
      studentList.forEach(s => {
        initialAttendance[s.id] = { status: 'present', remarks: '' };
      });
      setAttendance(initialAttendance);
    } catch (error) {
      console.error('Error fetching students:', error);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (studentId, status) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], status }
    }));
  };

  const handleSaveAttendance = async () => {
    try {
      setSaving(true);
      const attendanceRecords = Object.entries(attendance).map(([studentId, data]) => ({
        studentId,
        status: data.status,
        remarks: data.remarks,
      }));

      await api.post('/teachers/mark-attendance', {
        classId: selectedClass,
        date: selectedDate,
        attendanceRecords,
      });

      alert('Attendance saved successfully!');
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert('Error saving attendance');
    } finally {
      setSaving(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present':
        return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'absent':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'late':
        return <Clock className="w-5 h-5 text-amber-500" />;
      case 'excused':
        return <AlertCircle className="w-5 h-5 text-blue-500" />;
      default:
        return null;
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

  // Student view - show their own attendance
  if (role === 'student') {
    return (
      <div className="min-h-screen -m-6 p-6 space-y-8" style={neumorphicBase}>
        {/* Neumorphic Header */}
        <div className="rounded-3xl p-8" style={neumorphicRaised}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={neumorphicInset}>
              <ClipboardCheck className="w-7 h-7 text-teal-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-700">My Attendance</h1>
              <p className="text-gray-500 mt-1">View your attendance record and statistics</p>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        {myAttendance?.summary && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="rounded-2xl p-5" style={neumorphicRaised}>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl" style={neumorphicInset}>
                  <CheckCircle className="w-6 h-6 text-emerald-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-700">{myAttendance.summary.present}</p>
                  <p className="text-sm font-medium text-emerald-600">Present</p>
                </div>
              </div>
            </div>
            
            <div className="rounded-2xl p-5" style={neumorphicRaised}>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl" style={neumorphicInset}>
                  <XCircle className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-700">{myAttendance.summary.absent}</p>
                  <p className="text-sm font-medium text-red-600">Absent</p>
                </div>
              </div>
            </div>
            
            <div className="rounded-2xl p-5" style={neumorphicRaised}>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl" style={neumorphicInset}>
                  <Clock className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-700">{myAttendance.summary.late}</p>
                  <p className="text-sm font-medium text-amber-600">Late</p>
                </div>
              </div>
            </div>
            
            <div className="rounded-2xl p-5" style={neumorphicRaised}>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl" style={neumorphicInset}>
                  <AlertCircle className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-700">{myAttendance.summary.excused}</p>
                  <p className="text-sm font-medium text-blue-600">Excused</p>
                </div>
              </div>
            </div>
            
            <div className="rounded-2xl p-5" style={neumorphicRaised}>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl" style={neumorphicInset}>
                  <TrendingUp className="w-6 h-6 text-teal-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-700">{myAttendance.summary.attendanceRate}%</p>
                  <p className="text-sm font-medium text-teal-600">Rate</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Attendance History */}
        <div className="rounded-3xl p-6" style={neumorphicRaised}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl" style={neumorphicInset}>
              <Calendar className="w-5 h-5 text-teal-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-700">Attendance History</h2>
          </div>
          
          {myAttendance?.attendance?.length > 0 ? (
            <div className="space-y-3">
              {myAttendance.attendance.map((record, index) => (
                <div 
                  key={index} 
                  className="flex items-center justify-between p-4 rounded-xl"
                  style={neumorphicInset}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-xl ${
                      record.status === 'present' ? 'bg-emerald-100' :
                      record.status === 'absent' ? 'bg-red-100' :
                      record.status === 'late' ? 'bg-amber-100' : 'bg-blue-100'
                    }`}>
                      {getStatusIcon(record.status)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-700">
                        {new Date(record.date).toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </p>
                      <p className="text-sm text-gray-500">{record.class?.name || 'N/A'}</p>
                    </div>
                  </div>
                  <span className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize
                    ${record.status === 'present' ? 'bg-emerald-100 text-emerald-700' : ''}
                    ${record.status === 'absent' ? 'bg-red-100 text-red-700' : ''}
                    ${record.status === 'late' ? 'bg-amber-100 text-amber-700' : ''}
                    ${record.status === 'excused' ? 'bg-blue-100 text-blue-700' : ''}
                  `}>
                    {record.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={neumorphicInset}>
                <ClipboardCheck className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">No attendance records found</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Teacher/Admin view - mark attendance
  return (
    <div className="min-h-screen -m-6 p-6 space-y-8" style={neumorphicBase}>
      {/* Neumorphic Header */}
      <div className="rounded-3xl p-8" style={neumorphicRaised}>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={neumorphicInset}>
            <ClipboardCheck className="w-7 h-7 text-teal-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-700">Mark Attendance</h1>
            <p className="text-gray-500 mt-1">Record daily student attendance for your classes</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-3xl p-6" style={neumorphicRaised}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-2">Select Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-none outline-none transition-all text-gray-700"
              style={neumorphicInset}
            >
              <option value="">Choose a class...</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} {cls.section ? `- ${cls.section}` : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-2">Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-none outline-none transition-all text-gray-700"
              style={neumorphicInset}
            />
          </div>
        </div>
      </div>

      {/* Student List */}
      {selectedClass ? (
        <div className="rounded-3xl p-6" style={neumorphicRaised}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl" style={neumorphicInset}>
                <Users className="w-5 h-5 text-teal-500" />
              </div>
              <h2 className="text-xl font-bold text-gray-700">
                Students ({students.length})
              </h2>
            </div>
            <button
              onClick={handleSaveAttendance}
              disabled={saving || students.length === 0}
              className="flex items-center gap-2 px-6 py-3 bg-teal-500 hover:bg-teal-600 disabled:bg-gray-400 text-white font-semibold rounded-xl transition-all duration-300"
              style={neumorphicRaised}
            >
              <Save className="w-5 h-5" />
              {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>

          {students.length > 0 ? (
            <div className="space-y-3">
              {students.map((student) => (
                <div 
                  key={student.id} 
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl gap-4"
                  style={neumorphicInset}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-teal-500 flex items-center justify-center text-white font-bold">
                      {student.user?.firstName?.[0]}{student.user?.lastName?.[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-700">
                        {student.user?.firstName} {student.user?.lastName}
                      </p>
                      <p className="text-sm text-gray-500">{student.studentId}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {['present', 'absent', 'late', 'excused'].map((status) => (
                      <button
                        key={status}
                        onClick={() => handleStatusChange(student.id, status)}
                        className="px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 capitalize"
                        style={
                          attendance[student.id]?.status === status
                            ? { 
                                ...neumorphicPressed, 
                                color: status === 'present' ? '#059669' : 
                                       status === 'absent' ? '#dc2626' : 
                                       status === 'late' ? '#d97706' : '#2563eb' 
                              }
                            : { ...neumorphicRaised, color: '#6b7280' }
                        }
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={neumorphicInset}>
                <Users className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">No students enrolled in this class</p>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-3xl p-12 text-center" style={neumorphicRaised}>
          <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={neumorphicInset}>
            <ClipboardCheck className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Select a Class</h3>
          <p className="text-gray-500">Choose a class from the dropdown above to mark attendance</p>
        </div>
      )}
    </div>
  );
};

export default Attendance;
