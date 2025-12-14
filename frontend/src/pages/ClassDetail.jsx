import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const ClassDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [classData, setClassData] = useState(null);
  const [students, setStudents] = useState([]);
  const [availableStudents, setAvailableStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('students');
  
  // Modals
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [showCreateStudentModal, setShowCreateStudentModal] = useState(false);
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [showAssignTeacherModal, setShowAssignTeacherModal] = useState(false);
  const [selectedSubjectForTeacher, setSelectedSubjectForTeacher] = useState(null);
  
  // Form states
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [newStudent, setNewStudent] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    admissionNumber: '',
    dateOfBirth: '',
    gender: '',
    address: ''
  });
  const [createdCredentials, setCreatedCredentials] = useState(null);

  const role = user?.role?.name;
  const canManage = ['admin', 'dos'].includes(role);

  const fetchClassData = useCallback(async () => {
    try {
      const response = await api.get(`/classes/${id}`);
      setClassData(response.data.data);
    } catch (err) {
      setError('Failed to fetch class details');
      console.error(err);
    }
  }, [id]);

  const fetchStudents = useCallback(async () => {
    try {
      const response = await api.get(`/classes/${id}/students`);
      setStudents(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch students:', err);
    }
  }, [id]);

  const fetchAvailableStudents = useCallback(async () => {
    try {
      const response = await api.get(`/students/not-in-class/${id}`);
      setAvailableStudents(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch available students:', err);
    }
  }, [id]);

  const fetchSubjects = useCallback(async () => {
    try {
      const response = await api.get(`/classes/${id}/subjects`);
      setSubjects(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch subjects:', err);
    }
  }, [id]);

  const fetchAvailableSubjects = useCallback(async () => {
    try {
      const response = await api.get(`/classes/${id}/subjects-available`);
      setAvailableSubjects(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch available subjects:', err);
    }
  }, [id]);

  const fetchTeachers = useCallback(async () => {
    try {
      const response = await api.get('/teachers');
      setTeachers(response.data.data?.teachers || response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch teachers:', err);
    }
  }, []);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      await Promise.all([fetchClassData(), fetchStudents(), fetchSubjects()]);
      if (canManage) {
        fetchTeachers();
      }
      setLoading(false);
    };
    fetchAll();
  }, [fetchClassData, fetchStudents, fetchSubjects, canManage, fetchTeachers]);

  const handleEnrollStudent = async (e) => {
    e.preventDefault();
    if (!selectedStudentId) return;

    try {
      await api.post('/students/enroll', {
        studentId: selectedStudentId,
        classId: id,
        rollNumber: rollNumber || null
      });
      await fetchStudents();
      await fetchAvailableStudents();
      setShowEnrollModal(false);
      setSelectedStudentId('');
      setRollNumber('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to enroll student');
    }
  };

  const handleUnenrollStudent = async (studentId) => {
    if (!window.confirm('Are you sure you want to remove this student from the class?')) return;

    try {
      await api.delete(`/students/${studentId}/unenroll/${id}`);
      await fetchStudents();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to unenroll student');
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    
    try {
      const response = await api.post('/students/create', {
        ...newStudent,
        classId: id,
        rollNumber: rollNumber || null
      });
      
      setCreatedCredentials(response.data.credentials);
      await fetchStudents();
      
      // Reset form but keep modal open to show credentials
      setNewStudent({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        admissionNumber: '',
        dateOfBirth: '',
        gender: '',
        address: ''
      });
      setRollNumber('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create student');
    }
  };

  const closeCreateModal = () => {
    setShowCreateStudentModal(false);
    setCreatedCredentials(null);
    setNewStudent({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      admissionNumber: '',
      dateOfBirth: '',
      gender: '',
      address: ''
    });
  };

  const openEnrollModal = async () => {
    await fetchAvailableStudents();
    setShowEnrollModal(true);
  };

  // Subject handlers
  const openAddSubjectModal = async () => {
    await fetchAvailableSubjects();
    setShowAddSubjectModal(true);
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!selectedSubjectId) return;

    try {
      await api.post(`/classes/${id}/subjects`, { subjectId: selectedSubjectId });
      await fetchSubjects();
      await fetchAvailableSubjects();
      setShowAddSubjectModal(false);
      setSelectedSubjectId('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add subject');
    }
  };

  const handleRemoveSubject = async (subjectId) => {
    if (!window.confirm('Are you sure you want to remove this subject from the class?')) return;

    try {
      await api.delete(`/classes/${id}/subjects/${subjectId}`);
      await fetchSubjects();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove subject');
    }
  };

  const openAssignTeacherModal = (subject) => {
    setSelectedSubjectForTeacher(subject);
    setSelectedTeacherId('');
    setShowAssignTeacherModal(true);
  };

  const handleAssignTeacher = async (e) => {
    e.preventDefault();
    if (!selectedTeacherId || !selectedSubjectForTeacher) return;

    try {
      await api.post(`/subjects/${selectedSubjectForTeacher.id}/assign-teacher`, { 
        teacherId: selectedTeacherId 
      });
      await fetchSubjects();
      setShowAssignTeacherModal(false);
      setSelectedSubjectForTeacher(null);
      setSelectedTeacherId('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign teacher');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/classes')}
            className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition-all
                     shadow-[3px_3px_6px_#d1d5db,-3px_-3px_6px_#ffffff]"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              {classData?.name}
            </h1>
            <p className="text-gray-500">
              Section: {classData?.section || 'N/A'} | Academic Year: {classData?.academicYear || 'N/A'}
            </p>
            {classData?.classTeacher?.user && (
              <p className="text-gray-500">
                Class Teacher: {classData.classTeacher.user.firstName} {classData.classTeacher.user.lastName}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {['students', 'subjects', 'attendance'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 rounded-xl font-medium capitalize transition-all
                       ${activeTab === tab 
                         ? 'bg-blue-500 text-white shadow-lg' 
                         : 'bg-gray-100 text-gray-600 hover:bg-gray-200 shadow-[3px_3px_6px_#d1d5db,-3px_-3px_6px_#ffffff]'
                       }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Students Tab */}
      {activeTab === 'students' && (
        <div className="rounded-2xl bg-gray-100 p-6
                       shadow-[8px_8px_16px_#d1d5db,-8px_-8px_16px_#ffffff]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-700">
              Students ({students.length})
            </h2>
            {canManage && (
              <div className="flex gap-3">
                <button
                  onClick={openEnrollModal}
                  className="px-4 py-2 rounded-xl bg-green-500 text-white font-medium
                           hover:bg-green-600 transition-all shadow-lg"
                >
                  + Enroll Existing
                </button>
                <button
                  onClick={() => setShowCreateStudentModal(true)}
                  className="px-4 py-2 rounded-xl bg-blue-500 text-white font-medium
                           hover:bg-blue-600 transition-all shadow-lg"
                >
                  + Create New Student
                </button>
              </div>
            )}
          </div>

          {students.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No students enrolled in this class yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Roll #</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Admission #</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Email</th>
                    {canManage && (
                      <th className="text-center py-3 px-4 font-semibold text-gray-600">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        {student.Enrollment?.rollNumber || '-'}
                      </td>
                      <td className="py-3 px-4 font-medium">
                        {student.user?.firstName} {student.user?.lastName}
                      </td>
                      <td className="py-3 px-4">{student.admissionNumber}</td>
                      <td className="py-3 px-4">{student.user?.email}</td>
                      {canManage && (
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handleUnenrollStudent(student.id)}
                            className="px-3 py-1 rounded-lg bg-red-100 text-red-600 text-sm
                                     hover:bg-red-200 transition-all"
                          >
                            Remove
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Subjects Tab */}
      {activeTab === 'subjects' && (
        <div className="rounded-2xl bg-gray-100 p-6
                       shadow-[8px_8px_16px_#d1d5db,-8px_-8px_16px_#ffffff]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-700">
              Subjects ({subjects.length})
            </h2>
            {canManage && (
              <button
                onClick={openAddSubjectModal}
                className="px-4 py-2 rounded-xl bg-green-500 text-white font-medium
                         hover:bg-green-600 transition-all shadow-lg"
              >
                + Add Subject
              </button>
            )}
          </div>

          {subjects.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No subjects assigned to this class yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjects.map((subject) => (
                <div 
                  key={subject.id}
                  className="bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-800">{subject.name}</h3>
                      <p className="text-sm text-gray-500">{subject.code}</p>
                    </div>
                    {canManage && (
                      <button
                        onClick={() => handleRemoveSubject(subject.id)}
                        className="text-red-500 hover:text-red-700 text-sm"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  
                  <div className="border-t pt-3">
                    <p className="text-xs text-gray-400 mb-1">Teacher(s):</p>
                    {subject.teachers && subject.teachers.length > 0 ? (
                      <div className="space-y-1">
                        {subject.teachers.map((teacher) => (
                          <p key={teacher.id} className="text-sm text-gray-600">
                            {teacher.user?.firstName} {teacher.user?.lastName}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 italic">No teacher assigned</p>
                    )}
                    {canManage && (
                      <button
                        onClick={() => openAssignTeacherModal(subject)}
                        className="mt-2 text-xs text-blue-500 hover:text-blue-700"
                      >
                        + Assign Teacher
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Attendance Tab - Placeholder */}
      {activeTab === 'attendance' && (
        <div className="rounded-2xl bg-gray-100 p-6
                       shadow-[8px_8px_16px_#d1d5db,-8px_-8px_16px_#ffffff]">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">
            Attendance Overview
          </h2>
          <p className="text-gray-500">Attendance overview coming soon...</p>
        </div>
      )}

      {/* Enroll Existing Student Modal */}
      {showEnrollModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md
                         shadow-[8px_8px_16px_#d1d5db,-8px_-8px_16px_#ffffff]">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Enroll Existing Student
            </h3>
            <form onSubmit={handleEnrollStudent} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Select Student
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200
                           focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="">-- Select Student --</option>
                  {availableStudents.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.user?.firstName} {student.user?.lastName} ({student.admissionNumber})
                    </option>
                  ))}
                </select>
                {availableStudents.length === 0 && (
                  <p className="text-sm text-gray-500 mt-1">
                    All students are already enrolled in this class.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Roll Number (Optional)
                </label>
                <input
                  type="text"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200
                           focus:outline-none focus:ring-2 focus:ring-blue-400"
                  placeholder="e.g., 1, 2, 3..."
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEnrollModal(false)}
                  className="flex-1 px-4 py-2 rounded-xl bg-gray-200 text-gray-700
                           hover:bg-gray-300 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedStudentId}
                  className="flex-1 px-4 py-2 rounded-xl bg-blue-500 text-white
                           hover:bg-blue-600 transition-all disabled:opacity-50"
                >
                  Enroll
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create New Student Modal */}
      {showCreateStudentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl my-8
                         shadow-[8px_8px_16px_#d1d5db,-8px_-8px_16px_#ffffff]">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Create New Student
            </h3>
            
            {createdCredentials ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-100 rounded-xl">
                  <p className="font-semibold text-green-800 mb-2">
                    ✓ Student created and enrolled successfully!
                  </p>
                  <div className="bg-white p-4 rounded-lg">
                    <p className="text-gray-600 mb-1">Login Credentials:</p>
                    <p className="font-mono text-gray-800">
                      Email: <strong>{createdCredentials.email}</strong>
                    </p>
                    <p className="font-mono text-gray-800">
                      Password: <strong>{createdCredentials.password}</strong>
                    </p>
                  </div>
                  <p className="text-sm text-green-700 mt-2">
                    Please save or share these credentials with the student.
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={closeCreateModal}
                    className="flex-1 px-4 py-2 rounded-xl bg-gray-200 text-gray-700
                             hover:bg-gray-300 transition-all"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => setCreatedCredentials(null)}
                    className="flex-1 px-4 py-2 rounded-xl bg-blue-500 text-white
                             hover:bg-blue-600 transition-all"
                  >
                    Create Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateStudent} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      First Name *
                    </label>
                    <input
                      type="text"
                      value={newStudent.firstName}
                      onChange={(e) => setNewStudent({...newStudent, firstName: e.target.value})}
                      required
                      className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200
                               focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      value={newStudent.lastName}
                      onChange={(e) => setNewStudent({...newStudent, lastName: e.target.value})}
                      required
                      className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200
                               focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={newStudent.email}
                      onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                      required
                      className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200
                               focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Phone
                    </label>
                    <input
                      type="text"
                      value={newStudent.phone}
                      onChange={(e) => setNewStudent({...newStudent, phone: e.target.value})}
                      className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200
                               focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Admission Number *
                    </label>
                    <input
                      type="text"
                      value={newStudent.admissionNumber}
                      onChange={(e) => setNewStudent({...newStudent, admissionNumber: e.target.value})}
                      required
                      className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200
                               focus:outline-none focus:ring-2 focus:ring-blue-400"
                      placeholder="e.g., STU001"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Roll Number
                    </label>
                    <input
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200
                               focus:outline-none focus:ring-2 focus:ring-blue-400"
                      placeholder="Roll number in this class"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Date of Birth *
                    </label>
                    <input
                      type="date"
                      value={newStudent.dateOfBirth}
                      onChange={(e) => setNewStudent({...newStudent, dateOfBirth: e.target.value})}
                      required
                      className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200
                               focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Gender *
                    </label>
                    <select
                      value={newStudent.gender}
                      onChange={(e) => setNewStudent({...newStudent, gender: e.target.value})}
                      required
                      className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200
                               focus:outline-none focus:ring-2 focus:ring-blue-400"
                    >
                      <option value="">-- Select --</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Password (leave blank for default: student123)
                    </label>
                    <input
                      type="text"
                      value={newStudent.password}
                      onChange={(e) => setNewStudent({...newStudent, password: e.target.value})}
                      className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200
                               focus:outline-none focus:ring-2 focus:ring-blue-400"
                      placeholder="student123"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Address
                    </label>
                    <textarea
                      value={newStudent.address}
                      onChange={(e) => setNewStudent({...newStudent, address: e.target.value})}
                      rows={2}
                      className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200
                               focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={closeCreateModal}
                    className="flex-1 px-4 py-2 rounded-xl bg-gray-200 text-gray-700
                             hover:bg-gray-300 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 rounded-xl bg-blue-500 text-white
                             hover:bg-blue-600 transition-all"
                  >
                    Create & Enroll
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Add Subject Modal */}
      {showAddSubjectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md
                         shadow-[8px_8px_16px_#d1d5db,-8px_-8px_16px_#ffffff]">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Add Subject to Class
            </h3>
            <form onSubmit={handleAddSubject} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Select Subject
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200
                           focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="">-- Select Subject --</option>
                  {availableSubjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name} ({subject.code})
                    </option>
                  ))}
                </select>
                {availableSubjects.length === 0 && (
                  <p className="text-sm text-gray-500 mt-1">
                    All subjects are already assigned to this class, or no subjects exist.
                  </p>
                )}
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddSubjectModal(false)}
                  className="flex-1 px-4 py-2 rounded-xl bg-gray-200 text-gray-700
                           hover:bg-gray-300 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedSubjectId}
                  className="flex-1 px-4 py-2 rounded-xl bg-green-500 text-white
                           hover:bg-green-600 transition-all disabled:opacity-50"
                >
                  Add Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Teacher Modal */}
      {showAssignTeacherModal && selectedSubjectForTeacher && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md
                         shadow-[8px_8px_16px_#d1d5db,-8px_-8px_16px_#ffffff]">
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Assign Teacher
            </h3>
            <p className="text-gray-500 mb-4">
              Subject: <strong>{selectedSubjectForTeacher.name}</strong>
            </p>
            <form onSubmit={handleAssignTeacher} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Select Teacher
                </label>
                <select
                  value={selectedTeacherId}
                  onChange={(e) => setSelectedTeacherId(e.target.value)}
                  required
                  className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200
                           focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="">-- Select Teacher --</option>
                  {teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.user?.firstName} {teacher.user?.lastName} - {teacher.specialization || 'General'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAssignTeacherModal(false);
                    setSelectedSubjectForTeacher(null);
                  }}
                  className="flex-1 px-4 py-2 rounded-xl bg-gray-200 text-gray-700
                           hover:bg-gray-300 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedTeacherId}
                  className="flex-1 px-4 py-2 rounded-xl bg-blue-500 text-white
                           hover:bg-blue-600 transition-all disabled:opacity-50"
                >
                  Assign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassDetail;
