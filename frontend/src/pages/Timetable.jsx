import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Calendar, Clock, BookOpen, GraduationCap } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const TIME_SLOTS = [
  '08:00 - 09:00',
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '12:00 - 13:00',
  '13:00 - 14:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
];

const Timetable = () => {
  const { user } = useAuth();
  const role = user?.role?.name;
  // Roles that can edit timetables
  const canEdit = ['admin', 'dos'].includes(role);
  // Roles that can view teaching-related data
  const isTeachingRole = ['admin', 'dos', 'class_teacher', 'teacher'].includes(role);
  
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [schedule, setSchedule] = useState({});
  const [loading, setLoading] = useState(true);
  const [subjects, setSubjects] = useState([]);

  // Neumorphic styles
  const neumorphicBase = { background: '#e0e5ec' };
  const neumorphicRaised = { boxShadow: '12px 12px 24px #bec3c9, -12px -12px 24px #ffffff' };
  const neumorphicPressed = { boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff' };
  const neumorphicInset = { boxShadow: 'inset 4px 4px 8px #bec3c9, inset -4px -4px 8px #ffffff' };

  useEffect(() => {
    fetchData();
  }, [role]);

  const fetchData = async () => {
    try {
      let classesData = [];
      let subjectsData = [];

      if (role === 'student') {
        const response = await api.get('/students/my-timetable');
        classesData = response.data.data?.classes || [];
      } else if (role === 'teacher' || role === 'class_teacher') {
        const [classesRes, subjectsRes] = await Promise.all([
          api.get('/teachers/my-classes'),
          api.get('/teachers/my-subjects'),
        ]);
        classesData = classesRes.data.data?.classes || [];
        subjectsData = subjectsRes.data.data?.subjects || [];
      } else {
        // Admin and DOS see all classes
        const [classesRes, subjectsRes] = await Promise.all([
          api.get('/timetable'),
          api.get('/subjects'),
        ]);
        classesData = classesRes.data.data?.classes || [];
        subjectsData = subjectsRes.data.data?.subjects || [];
      }

      setClasses(classesData);
      setSubjects(subjectsData);
      
      if (classesData.length > 0) {
        const firstClass = classesData[0];
        setSelectedClass(firstClass);
        setSchedule(firstClass.schedule || {});
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClassChange = async (classData) => {
    setSelectedClass(classData);
    try {
      const response = await api.get(`/timetable/class/${classData.id}`);
      setSchedule(response.data.data.schedule || {});
    } catch (error) {
      console.error('Error fetching class timetable:', error);
      setSchedule({});
    }
  };

  const handleSlotChange = async (day, timeSlot, subjectId) => {
    const newSchedule = { ...schedule };
    if (!newSchedule[day]) newSchedule[day] = {};
    
    if (subjectId === '') {
      delete newSchedule[day][timeSlot];
    } else {
      newSchedule[day][timeSlot] = subjectId;
    }
    
    setSchedule(newSchedule);

    try {
      await api.put(`/timetable/class/${selectedClass.id}`, { schedule: newSchedule });
    } catch (error) {
      console.error('Error updating timetable:', error);
    }
  };

  const getSubjectName = (subjectId) => {
    const subject = subjects.find((s) => s.id === subjectId);
    return subject ? subject.name : '';
  };

  const getSubjectCode = (subjectId) => {
    const subject = subjects.find((s) => s.id === subjectId);
    return subject ? subject.code : '';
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

  return (
    <div className="min-h-screen -m-6 p-6 space-y-6" style={neumorphicBase}>
      {/* Neumorphic Page Header */}
      <div className="rounded-3xl p-8" style={{ ...neumorphicRaised, backgroundColor: '#e0e5ec' }}>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={neumorphicInset}>
            <Calendar className="w-7 h-7 text-teal-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-700">Timetable</h1>
            <p className="text-gray-500 mt-1">View and manage class schedules</p>
          </div>
        </div>
      </div>

      {/* Neumorphic Class Selector */}
      <div className="rounded-3xl p-6" style={{ ...neumorphicRaised, backgroundColor: '#e0e5ec' }}>
        <div className="flex items-center gap-4 mb-5">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={neumorphicInset}>
            <GraduationCap className="w-5 h-5 text-teal-600" />
          </div>
          <span className="font-bold text-gray-700 text-lg">Select Class</span>
        </div>
        <div className="flex flex-wrap gap-3">
          {classes.map((classData) => (
            <button
              key={classData.id}
              onClick={() => handleClassChange(classData)}
              className="px-5 py-2.5 rounded-xl font-semibold transition-all duration-300"
              style={
                selectedClass?.id === classData.id
                  ? { ...neumorphicPressed, backgroundColor: '#e0e5ec', color: '#0d9488' }
                  : { ...neumorphicRaised, backgroundColor: '#e0e5ec', color: '#4b5563' }
              }
            >
              {classData.name} - {classData.grade}
            </button>
          ))}
        </div>
      </div>

      {selectedClass ? (
        <div className="rounded-3xl p-6 overflow-hidden" style={{ ...neumorphicRaised, backgroundColor: '#e0e5ec' }}>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={neumorphicInset}>
              <Clock className="w-6 h-6 text-teal-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-700">
                {selectedClass.name} - Grade {selectedClass.grade}
              </h2>
              <p className="text-sm text-gray-500 flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ ...neumorphicInset, backgroundColor: '#e0e5ec', color: '#0d9488' }}>{selectedClass.academicYear}</span>
                <span>•</span>
                <span>Room {selectedClass.room || 'TBA'}</span>
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl" style={{ ...neumorphicInset, backgroundColor: '#e0e5ec', padding: '16px' }}>
            <table className="w-full min-w-[800px]">
              <thead>
                <tr>
                  <th className="py-4 px-4 text-left text-sm font-bold text-gray-600 rounded-tl-xl" style={{ backgroundColor: '#d4d9e0' }}>Time</th>
                  {DAYS.map((day, index) => (
                    <th key={day} className={`py-4 px-4 text-center text-sm font-bold text-gray-600 ${index === DAYS.length - 1 ? 'rounded-tr-xl' : ''}`} style={{ backgroundColor: '#d4d9e0' }}>
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TIME_SLOTS.map((timeSlot, index) => (
                  <tr key={timeSlot}>
                    <td className="py-3 px-4 text-sm font-semibold text-gray-600 whitespace-nowrap" style={{ backgroundColor: index % 2 === 0 ? '#e0e5ec' : '#d8dde4' }}>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-teal-500"></div>
                        {timeSlot}
                      </div>
                    </td>
                    {DAYS.map((day) => {
                      const subjectId = schedule[day]?.[timeSlot];
                      const subjectName = getSubjectName(subjectId);
                      const subjectCode = getSubjectCode(subjectId);
                      
                      return (
                        <td key={`${day}-${timeSlot}`} className="py-2 px-2" style={{ backgroundColor: index % 2 === 0 ? '#e0e5ec' : '#d8dde4' }}>
                          {canEdit ? (
                            <select
                              value={subjectId || ''}
                              onChange={(e) => handleSlotChange(day, timeSlot, e.target.value)}
                              className="w-full px-3 py-2.5 text-sm rounded-xl border-none outline-none font-medium transition-all duration-300"
                              style={
                                subjectId
                                  ? { ...neumorphicPressed, backgroundColor: '#e0e5ec', color: '#0d9488' }
                                  : { ...neumorphicInset, backgroundColor: '#e0e5ec', color: '#6b7280' }
                              }
                            >
                              <option value="">—</option>
                              {subjects.map((subject) => (
                                <option key={subject.id} value={subject.id}>
                                  {subject.code}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <div 
                              className="px-3 py-2.5 text-sm rounded-xl text-center font-semibold transition-all duration-300"
                              style={
                                subjectId
                                  ? { ...neumorphicPressed, backgroundColor: '#e0e5ec', color: '#0d9488' }
                                  : { backgroundColor: '#e0e5ec', color: '#9ca3af' }
                              }
                            >
                              {subjectCode || '—'}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Legend - Neumorphic */}
          <div className="mt-6 pt-5">
            <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-teal-500" />
              Subject Legend
            </h3>
            <div className="flex flex-wrap gap-2">
              {subjects.slice(0, 8).map((subject) => (
                <span
                  key={subject.id}
                  className="px-4 py-1.5 text-xs font-semibold rounded-full transition-all duration-300"
                  style={{ ...neumorphicRaised, backgroundColor: '#e0e5ec', color: '#374151' }}
                >
                  <span className="font-bold text-teal-600">{subject.code}</span>: {subject.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl p-12 text-center" style={{ ...neumorphicRaised, backgroundColor: '#e0e5ec' }}>
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center" style={neumorphicInset}>
            <Calendar className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-bold text-gray-600 mb-2">No Classes Available</h3>
          <p className="text-gray-500">Create a class first to view the timetable.</p>
        </div>
      )}
    </div>
  );
};

export default Timetable;
