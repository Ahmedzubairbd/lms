import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  FileText, Users, BookOpen, Plus, TrendingUp, Award, X, 
  BarChart3, Target, Calendar, Hash 
} from 'lucide-react';

const Grades = () => {
  const { user } = useAuth();
  const role = user?.role?.name;
  
  const [loading, setLoading] = useState(true);
  const [myGrades, setMyGrades] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [gradeForm, setGradeForm] = useState({
    studentId: '',
    subjectId: '',
    score: '',
    maxScore: '100',
    gradeType: 'exam',
    term: 'first',
    remarks: '',
  });

  // Neumorphic styles
  const neumorphicBase = { background: '#e0e5ec' };
  const neumorphicRaised = { boxShadow: '12px 12px 24px #bec3c9, -12px -12px 24px #ffffff', backgroundColor: '#e0e5ec' };
  const neumorphicPressed = { boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff', backgroundColor: '#e0e5ec' };
  const neumorphicInset = { boxShadow: 'inset 4px 4px 8px #bec3c9, inset -4px -4px 8px #ffffff', backgroundColor: '#e0e5ec' };

  // Roles that can manage grades
  const canManageGrades = ['admin', 'dos', 'class_teacher', 'teacher'].includes(role);

  useEffect(() => {
    if (role === 'student') {
      fetchMyGrades();
    } else if (canManageGrades) {
      fetchTeacherData();
    }
  }, [role]);

  useEffect(() => {
    if (selectedClass) {
      fetchStudentsForClass();
    }
  }, [selectedClass]);

  const fetchMyGrades = async () => {
    try {
      const response = await api.get('/students/my-grades');
      setMyGrades(response.data.data?.grades || []);
    } catch (error) {
      console.error('Error fetching grades:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeacherData = async () => {
    try {
      // Teachers and class teachers see their assigned data, admins/DOS see all
      if (role === 'teacher' || role === 'class_teacher') {
        const [classesRes, subjectsRes] = await Promise.all([
          api.get('/teachers/my-classes'),
          api.get('/teachers/my-subjects'),
        ]);
        setClasses(classesRes.data.data?.classes || []);
        setSubjects(subjectsRes.data.data?.subjects || []);
      } else {
        const [classesRes, subjectsRes] = await Promise.all([
          api.get('/classes'),
          api.get('/subjects'),
        ]);
        setClasses(classesRes.data.data?.classes || []);
        setSubjects(subjectsRes.data.data?.subjects || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentsForClass = async () => {
    try {
      const response = await api.get(`/classes/${selectedClass}/students`);
      setStudents(response.data.data?.students || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleAddGrade = async (e) => {
    e.preventDefault();
    try {
      await api.post('/teachers/add-grade', {
        ...gradeForm,
        score: parseFloat(gradeForm.score),
        maxScore: parseFloat(gradeForm.maxScore),
      });
      setShowAddModal(false);
      setGradeForm({
        studentId: '',
        subjectId: '',
        score: '',
        maxScore: '100',
        gradeType: 'exam',
        term: 'first',
        remarks: '',
      });
      alert('Grade added successfully!');
    } catch (error) {
      console.error('Error adding grade:', error);
      alert('Error adding grade');
    }
  };

  const getGradeColor = (score, maxScore) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 90) return 'text-emerald-700 bg-emerald-100';
    if (percentage >= 80) return 'text-blue-700 bg-blue-100';
    if (percentage >= 70) return 'text-amber-700 bg-amber-100';
    if (percentage >= 60) return 'text-orange-700 bg-orange-100';
    return 'text-red-700 bg-red-100';
  };

  const getGradeGradient = (score, maxScore) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 90) return 'from-emerald-400 to-emerald-600';
    if (percentage >= 80) return 'from-blue-400 to-blue-600';
    if (percentage >= 70) return 'from-amber-400 to-amber-600';
    if (percentage >= 60) return 'from-orange-400 to-orange-600';
    return 'from-red-400 to-red-600';
  };

  const getLetterGrade = (score, maxScore) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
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

  // Student view - show their own grades
  if (role === 'student') {
    const averageScore = myGrades.length > 0 
      ? (myGrades.reduce((sum, g) => sum + (g.score / g.maxScore) * 100, 0) / myGrades.length).toFixed(1)
      : 0;

    return (
      <div className="min-h-screen -m-6 p-6 space-y-8" style={neumorphicBase}>
        {/* Neumorphic Header */}
        <div className="rounded-3xl p-8" style={neumorphicRaised}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={neumorphicInset}>
              <BarChart3 className="w-7 h-7 text-teal-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-700">My Grades</h1>
              <p className="text-gray-500 mt-1">Track your academic progress and achievements</p>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl p-6" style={neumorphicRaised}>
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl" style={neumorphicInset}>
                <FileText className="w-7 h-7 text-teal-500" />
              </div>
              <div>
                <p className="text-4xl font-bold text-gray-700">{myGrades.length}</p>
                <p className="text-gray-500 font-medium">Total Grades</p>
              </div>
            </div>
          </div>
          
          <div className="rounded-3xl p-6" style={neumorphicRaised}>
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl" style={neumorphicInset}>
                <TrendingUp className="w-7 h-7 text-emerald-500" />
              </div>
              <div>
                <p className="text-4xl font-bold text-gray-700">{averageScore}%</p>
                <p className="text-gray-500 font-medium">Average Score</p>
              </div>
            </div>
          </div>
          
          <div className="rounded-3xl p-6" style={neumorphicRaised}>
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl" style={neumorphicInset}>
                <Award className="w-7 h-7 text-purple-500" />
              </div>
              <div>
                <p className="text-4xl font-bold text-gray-700">
                  {getLetterGrade(parseFloat(averageScore), 100)}
                </p>
                <p className="text-gray-500 font-medium">Overall Grade</p>
              </div>
            </div>
          </div>
        </div>

        {/* Grades List */}
        <div className="rounded-3xl p-6" style={neumorphicRaised}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl" style={neumorphicInset}>
              <Calendar className="w-5 h-5 text-teal-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-700">Grade History</h2>
          </div>
          
          {myGrades.length > 0 ? (
            <div className="overflow-x-auto rounded-2xl p-4" style={neumorphicInset}>
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="text-left py-4 px-4 font-semibold text-gray-600 rounded-l-xl" style={{ backgroundColor: '#d4d9e0' }}>Subject</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-600" style={{ backgroundColor: '#d4d9e0' }}>Type</th>
                    <th className="text-center py-4 px-4 font-semibold text-gray-600" style={{ backgroundColor: '#d4d9e0' }}>Score</th>
                    <th className="text-center py-4 px-4 font-semibold text-gray-600" style={{ backgroundColor: '#d4d9e0' }}>Grade</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-600" style={{ backgroundColor: '#d4d9e0' }}>Date</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-600 rounded-r-xl" style={{ backgroundColor: '#d4d9e0' }}>Teacher</th>
                  </tr>
                </thead>
                <tbody>
                  {myGrades.map((grade, index) => (
                    <tr key={grade.id} style={{ backgroundColor: index % 2 === 0 ? '#e0e5ec' : '#d8dde4' }}>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl ${
                            (grade.score / grade.maxScore) * 100 >= 80 ? 'bg-emerald-500' :
                            (grade.score / grade.maxScore) * 100 >= 60 ? 'bg-teal-500' : 'bg-amber-500'
                          }`}>
                            <BookOpen className="w-4 h-4 text-white" />
                          </div>
                          <p className="font-semibold text-gray-700">{grade.subject?.name || 'N/A'}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-3 py-1.5 rounded-lg text-sm font-medium capitalize" style={neumorphicRaised}>
                          {grade.gradeType}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className="font-bold text-gray-700">{grade.score}</span>
                        <span className="text-gray-400">/{grade.maxScore}</span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`px-4 py-2 rounded-xl text-sm font-bold ${getGradeColor(grade.score, grade.maxScore)}`}>
                          {getLetterGrade(grade.score, grade.maxScore)}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-500">
                        {new Date(grade.gradedAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4 text-gray-600">
                        {grade.gradedBy?.user?.firstName} {grade.gradedBy?.user?.lastName}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={neumorphicInset}>
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">No grades recorded yet</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Teacher/Admin view - add grades
  return (
    <div className="min-h-screen -m-6 p-6 space-y-8" style={neumorphicBase}>
      {/* Neumorphic Header */}
      <div className="rounded-3xl p-8" style={neumorphicRaised}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={neumorphicInset}>
              <BarChart3 className="w-7 h-7 text-teal-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-700">Manage Grades</h1>
              <p className="text-gray-500 mt-1">Add and manage student grades</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-teal-500 hover:bg-teal-600 text-white font-semibold rounded-xl transition-all duration-300"
          >
            <Plus className="w-5 h-5" />
            Add Grade
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-3xl p-6" style={neumorphicRaised}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-2">Filter by Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-none outline-none transition-all text-gray-700"
              style={neumorphicInset}
            >
              <option value="">All Classes</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} {cls.section ? `- ${cls.section}` : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-2">Filter by Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-none outline-none transition-all text-gray-700"
              style={neumorphicInset}
            >
              <option value="">All Subjects</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Info Card */}
      <div className="rounded-3xl p-12 text-center" style={neumorphicRaised}>
        <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={neumorphicInset}>
          <FileText className="w-10 h-10 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">Ready to Add Grades</h3>
        <p className="text-gray-500 mb-2">Click "Add Grade" to record a new grade</p>
        <p className="text-sm text-gray-400">Use the filters above to view grades by class or subject</p>
      </div>

      {/* Neumorphic Add Grade Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto" style={{ ...neumorphicRaised, backgroundColor: '#e0e5ec' }}>
            <div className="p-6 border-b border-gray-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl" style={neumorphicInset}>
                    <Plus className="w-5 h-5 text-teal-500" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-700">Add New Grade</h2>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 rounded-xl transition-all"
                  style={neumorphicRaised}
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>
            
            <form onSubmit={handleAddGrade} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Class</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-none outline-none transition-all text-gray-700"
                  style={neumorphicInset}
                  required
                >
                  <option value="">Select Class...</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name} {cls.section ? `- ${cls.section}` : ''}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Student</label>
                <select
                  value={gradeForm.studentId}
                  onChange={(e) => setGradeForm({ ...gradeForm, studentId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-none outline-none transition-all text-gray-700 disabled:opacity-50"
                  style={neumorphicInset}
                  required
                  disabled={!selectedClass}
                >
                  <option value="">Select Student...</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.user?.firstName} {student.user?.lastName}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Subject</label>
                <select
                  value={gradeForm.subjectId}
                  onChange={(e) => setGradeForm({ ...gradeForm, subjectId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-none outline-none transition-all text-gray-700"
                  style={neumorphicInset}
                  required
                >
                  <option value="">Select Subject...</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Score</label>
                  <input
                    type="number"
                    min="0"
                    max={gradeForm.maxScore}
                    value={gradeForm.score}
                    onChange={(e) => setGradeForm({ ...gradeForm, score: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-none outline-none transition-all text-gray-700"
                    style={neumorphicInset}
                    placeholder="85"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Max Score</label>
                  <input
                    type="number"
                    min="1"
                    value={gradeForm.maxScore}
                    onChange={(e) => setGradeForm({ ...gradeForm, maxScore: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-none outline-none transition-all text-gray-700"
                    style={neumorphicInset}
                    placeholder="100"
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Grade Type</label>
                  <select
                    value={gradeForm.gradeType}
                    onChange={(e) => setGradeForm({ ...gradeForm, gradeType: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-none outline-none transition-all text-gray-700"
                    style={neumorphicInset}
                  >
                    <option value="exam">Exam</option>
                    <option value="quiz">Quiz</option>
                    <option value="assignment">Assignment</option>
                    <option value="project">Project</option>
                    <option value="midterm">Midterm</option>
                    <option value="final">Final</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Term</label>
                  <select
                    value={gradeForm.term}
                    onChange={(e) => setGradeForm({ ...gradeForm, term: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-none outline-none transition-all text-gray-700"
                    style={neumorphicInset}
                  >
                    <option value="first">First Term</option>
                    <option value="second">Second Term</option>
                    <option value="third">Third Term</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Remarks (Optional)</label>
                <textarea
                  value={gradeForm.remarks}
                  onChange={(e) => setGradeForm({ ...gradeForm, remarks: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-none outline-none transition-all text-gray-700 resize-none"
                  style={neumorphicInset}
                  rows="2"
                  placeholder="Additional comments..."
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)} 
                  className="flex-1 px-6 py-3 font-semibold rounded-xl transition-all text-gray-600"
                  style={neumorphicRaised}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-6 py-3 bg-teal-500 hover:bg-teal-600 text-white font-semibold rounded-xl transition-colors"
                >
                  Add Grade
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Grades;
