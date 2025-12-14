import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  Users, Search, Plus, Mail, X,
  GraduationCap, Eye, Edit, Trash2, 
  CheckCircle, XCircle, Filter, Download
} from 'lucide-react';

const Students = () => {
  const { user } = useAuth();
  const role = user?.role?.name;
  const canManage = ['admin', 'dos', 'class_teacher'].includes(role);
  const canCreate = ['admin', 'dos'].includes(role);
  
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [formData, setFormData] = useState({
    dateOfBirth: '',
    gender: 'male',
    bloodGroup: '',
    status: 'active',
  });
  const [newStudent, setNewStudent] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    admissionNumber: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    classId: '',
    rollNumber: ''
  });

  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await api.get('/students');
      setStudents(response.data.data.students || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await api.get('/classes');
      setClasses(response.data.data.classes || []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/students/create', newStudent);
      setCreatedCredentials(response.data.credentials);
      fetchStudents();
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
        address: '',
        classId: '',
        rollNumber: ''
      });
    } catch (error) {
      console.error('Error creating student:', error);
      alert(error.response?.data?.message || 'Error creating student');
    }
  };

  const closeAddModal = () => {
    setShowAddModal(false);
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
      address: '',
      classId: '',
      rollNumber: ''
    });
  };

  const handleUpdateStudent = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/students/${selectedStudent.id}`, formData);
      fetchStudents();
      closeModal();
    } catch (error) {
      console.error('Error updating student:', error);
      alert(error.response?.data?.message || 'Error updating student');
    }
  };

  const openEditModal = (student) => {
    setSelectedStudent(student);
    setFormData({
      dateOfBirth: student.dateOfBirth ? student.dateOfBirth.split('T')[0] : '',
      gender: student.gender || 'male',
      bloodGroup: student.bloodGroup || '',
      status: student.status || 'active',
    });
    setShowModal(true);
  };

  const openViewModal = (student) => {
    setSelectedStudent(student);
    setShowViewModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setShowViewModal(false);
    setSelectedStudent(null);
    setFormData({
      dateOfBirth: '',
      gender: 'male',
      bloodGroup: '',
      status: 'active',
    });
  };

  const filteredStudents = students.filter(student =>
    `${student.user?.firstName} ${student.user?.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
    student.studentId?.toLowerCase().includes(search.toLowerCase())
  );

  // Neumorphic styles
  const neumorphicBase = { background: '#e0e5ec' };
  const neumorphicRaised = { boxShadow: '12px 12px 24px #bec3c9, -12px -12px 24px #ffffff' };
  const neumorphicPressed = { boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff' };
  const neumorphicInset = { boxShadow: 'inset 4px 4px 8px #bec3c9, inset -4px -4px 8px #ffffff' };

  if (loading) {
    return (
      <div className="min-h-screen -m-6 p-6 flex items-center justify-center" style={neumorphicBase}>
        <div className="w-20 h-20 rounded-full flex items-center justify-center" style={neumorphicRaised}>
          <div className="w-12 h-12 rounded-full border-4 border-emerald-200 animate-spin border-t-emerald-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen -m-6 p-6" style={neumorphicBase}>
      <div className="space-y-8">
        {/* Neumorphic Header */}
        <div className="rounded-3xl p-8 transition-all duration-300" style={neumorphicRaised}>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-5">
              <div 
                className="w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br from-emerald-400 to-emerald-600"
                style={neumorphicRaised}
              >
                <Users className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Student Management</p>
                <h1 className="text-3xl font-bold text-gray-800">Students</h1>
                <p className="text-gray-500 mt-1">Manage and track student records</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button 
                className="flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-gray-600 transition-all hover:scale-105"
                style={neumorphicRaised}
              >
                <Download className="w-5 h-5" /> Export
              </button>
              {canCreate && (
                <button 
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all hover:scale-105"
                  style={neumorphicRaised}
                >
                  <Plus className="w-5 h-5" /> Add Student
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="rounded-2xl p-6" style={neumorphicRaised}>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search students by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl outline-none transition-all text-gray-700 placeholder-gray-400"
                style={{ ...neumorphicInset, background: '#e0e5ec' }}
              />
            </div>
            <button 
              className="flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-gray-600 transition-all hover:scale-105"
              style={neumorphicRaised}
            >
              <Filter className="w-5 h-5" /> Filters
            </button>
        </div>
        <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
          <span className="font-medium">{filteredStudents.length} students found</span>
          <span className="w-1.5 h-1.5 rounded-full" style={neumorphicRaised}></span>
          <span>{students.filter(s => s.status === 'active').length} active</span>
        </div>
      </div>

      {/* Students Table/Cards */}
      {filteredStudents.length === 0 ? (
        <div className="rounded-2xl p-12 text-center" style={neumorphicRaised}>
          <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={neumorphicPressed}>
            <Users className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No Students Found</h3>
          <p className="text-gray-500 mb-6">
            {search ? 'Try adjusting your search criteria' : 'Get started by adding your first student'}
          </p>
          {!search && (
            <button 
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all hover:scale-105"
              style={neumorphicRaised}
            >
              <Plus className="w-5 h-5" /> Add First Student
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden" style={neumorphicRaised}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ background: '#d5dae1' }}>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Student</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Student ID</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Class</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Email</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Status</th>
                  <th className="text-right py-4 px-6 text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredStudents.map((student, index) => (
                  <tr 
                    key={student.id} 
                    className="group transition-colors hover:bg-[#d8dde4]"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div 
                            className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold shadow-md"
                          >
                            {student.user?.firstName?.[0]}{student.user?.lastName?.[0]}
                          </div>
                          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#e0e5ec] ${student.status === 'active' ? 'bg-emerald-500' : 'bg-gray-400'}`}></div>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800 group-hover:text-emerald-600 transition-colors">
                            {student.user?.firstName} {student.user?.lastName}
                          </p>
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <GraduationCap className="w-3 h-3" />
                            Student
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span 
                        className="px-3 py-1.5 rounded-lg text-sm font-mono text-gray-600"
                        style={neumorphicInset}
                      >
                        {student.studentId}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      {student.enrollments && student.enrollments.length > 0 ? (
                        <div>
                          <p className="font-medium text-gray-800">
                            {student.enrollments[0].class?.name}
                            {student.enrollments[0].class?.section && ` - ${student.enrollments[0].class.section}`}
                          </p>
                          <p className="text-xs text-gray-500">
                            Enrolled: {new Date(student.enrollments[0].enrollmentDate).getFullYear()}
                          </p>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400 italic">Not enrolled</span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-sm">{student.user?.email}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full ${
                        student.status === 'active' 
                          ? 'bg-emerald-100 text-emerald-700' 
                          : 'bg-gray-200 text-gray-600'
                      }`}>
                        {student.status === 'active' 
                          ? <CheckCircle className="w-3.5 h-3.5" />
                          : <XCircle className="w-3.5 h-3.5" />
                        }
                        {student.status}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => openViewModal(student)}
                          className="p-2 rounded-lg text-gray-500 hover:text-emerald-600 transition-all hover:scale-110"
                          style={neumorphicRaised}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canManage && (
                          <button 
                            onClick={() => openEditModal(student)}
                            className="p-2 rounded-lg text-gray-500 hover:text-emerald-600 transition-all hover:scale-110"
                            style={neumorphicRaised}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>

      {/* Edit Modal */}
      {showModal && selectedStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div 
            className="w-full max-w-md rounded-3xl p-8 max-h-[90vh] overflow-y-auto"
            style={{ ...neumorphicRaised, backgroundColor: '#e0e5ec' }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Edit Student</h2>
              <button
                onClick={closeModal}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-600 transition-all"
                style={neumorphicRaised}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-4 p-4 rounded-xl" style={neumorphicInset}>
              <p className="font-semibold text-gray-800">
                {selectedStudent.user?.firstName} {selectedStudent.user?.lastName}
              </p>
              <p className="text-sm text-gray-500">{selectedStudent.studentId}</p>
            </div>

            <form onSubmit={handleUpdateStudent} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Date of Birth</label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                  style={{ ...neumorphicInset, background: '#e0e5ec' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                  style={{ ...neumorphicInset, background: '#e0e5ec' }}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Blood Group</label>
                <select
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                  style={{ ...neumorphicInset, background: '#e0e5ec' }}
                >
                  <option value="">Select Blood Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                  style={{ ...neumorphicInset, background: '#e0e5ec' }}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="graduated">Graduated</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-3 rounded-xl font-semibold text-gray-600 transition-all hover:scale-105"
                  style={neumorphicRaised}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all hover:scale-105"
                >
                  Update Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && selectedStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div 
            className="w-full max-w-md rounded-3xl p-8 max-h-[90vh] overflow-y-auto"
            style={{ ...neumorphicRaised, backgroundColor: '#e0e5ec' }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Student Details</h2>
              <button
                onClick={closeModal}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-600 transition-all"
                style={neumorphicRaised}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-center mb-6">
              <div 
                className="w-20 h-20 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4"
              >
                {selectedStudent.user?.firstName?.[0]}{selectedStudent.user?.lastName?.[0]}
              </div>
              <h3 className="text-xl font-bold text-gray-800">
                {selectedStudent.user?.firstName} {selectedStudent.user?.lastName}
              </h3>
              <p className="text-gray-500">{selectedStudent.studentId}</p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between p-3 rounded-xl" style={neumorphicInset}>
                <span className="text-gray-500">Email</span>
                <span className="font-medium text-gray-700">{selectedStudent.user?.email}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl" style={neumorphicInset}>
                <span className="text-gray-500">Gender</span>
                <span className="font-medium text-gray-700 capitalize">{selectedStudent.gender || 'N/A'}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl" style={neumorphicInset}>
                <span className="text-gray-500">Date of Birth</span>
                <span className="font-medium text-gray-700">
                  {selectedStudent.dateOfBirth ? new Date(selectedStudent.dateOfBirth).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-xl" style={neumorphicInset}>
                <span className="text-gray-500">Blood Group</span>
                <span className="font-medium text-gray-700">{selectedStudent.bloodGroup || 'N/A'}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl" style={neumorphicInset}>
                <span className="text-gray-500">Status</span>
                <span className={`font-medium capitalize ${
                  selectedStudent.status === 'active' ? 'text-emerald-600' : 'text-gray-600'
                }`}>
                  {selectedStudent.status}
                </span>
              </div>
            </div>

            <button
              onClick={closeModal}
              className="w-full mt-6 py-3 rounded-xl font-semibold text-gray-600 transition-all hover:scale-105"
              style={neumorphicRaised}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div 
            className="w-full max-w-2xl rounded-3xl p-8 my-8"
            style={{ ...neumorphicRaised, backgroundColor: '#e0e5ec' }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Add New Student</h2>
              <button
                onClick={closeAddModal}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-600 transition-all"
                style={neumorphicRaised}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {createdCredentials ? (
              <div className="space-y-4">
                <div className="p-4 bg-emerald-100 rounded-xl">
                  <p className="font-semibold text-emerald-800 mb-2">
                    ✓ Student created successfully!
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
                  <p className="text-sm text-emerald-700 mt-2">
                    Please save or share these credentials with the student.
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={closeAddModal}
                    className="flex-1 py-3 rounded-xl font-semibold text-gray-600 transition-all hover:scale-105"
                    style={neumorphicRaised}
                  >
                    Close
                  </button>
                  <button
                    onClick={() => setCreatedCredentials(null)}
                    className="flex-1 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all hover:scale-105"
                  >
                    Add Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateStudent} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">First Name *</label>
                    <input
                      type="text"
                      value={newStudent.firstName}
                      onChange={(e) => setNewStudent({...newStudent, firstName: e.target.value})}
                      required
                      className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                      style={neumorphicInset}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">Last Name *</label>
                    <input
                      type="text"
                      value={newStudent.lastName}
                      onChange={(e) => setNewStudent({...newStudent, lastName: e.target.value})}
                      required
                      className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                      style={neumorphicInset}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">Email *</label>
                    <input
                      type="email"
                      value={newStudent.email}
                      onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                      required
                      className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                      style={neumorphicInset}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">Phone</label>
                    <input
                      type="text"
                      value={newStudent.phone}
                      onChange={(e) => setNewStudent({...newStudent, phone: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                      style={neumorphicInset}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">Admission Number *</label>
                    <input
                      type="text"
                      value={newStudent.admissionNumber}
                      onChange={(e) => setNewStudent({...newStudent, admissionNumber: e.target.value})}
                      required
                      placeholder="e.g., STU001"
                      className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                      style={neumorphicInset}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">Class (Optional)</label>
                    <select
                      value={newStudent.classId}
                      onChange={(e) => setNewStudent({...newStudent, classId: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                      style={neumorphicInset}
                    >
                      <option value="">-- No Class --</option>
                      {classes.map((cls) => (
                        <option key={cls.id} value={cls.id}>
                          {cls.name} - Section {cls.section}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">Date of Birth *</label>
                    <input
                      type="date"
                      value={newStudent.dateOfBirth}
                      onChange={(e) => setNewStudent({...newStudent, dateOfBirth: e.target.value})}
                      required
                      className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                      style={neumorphicInset}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">Gender *</label>
                    <select
                      value={newStudent.gender}
                      onChange={(e) => setNewStudent({...newStudent, gender: e.target.value})}
                      required
                      className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                      style={neumorphicInset}
                    >
                      <option value="">-- Select --</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-600 mb-2">
                      Password (leave blank for default: student123)
                    </label>
                    <input
                      type="text"
                      value={newStudent.password}
                      onChange={(e) => setNewStudent({...newStudent, password: e.target.value})}
                      placeholder="student123"
                      className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                      style={neumorphicInset}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-600 mb-2">Address</label>
                    <textarea
                      value={newStudent.address}
                      onChange={(e) => setNewStudent({...newStudent, address: e.target.value})}
                      rows={2}
                      className="w-full px-4 py-3 rounded-xl outline-none text-gray-700 resize-none"
                      style={neumorphicInset}
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={closeAddModal}
                    className="flex-1 py-3 rounded-xl font-semibold text-gray-600 transition-all hover:scale-105"
                    style={neumorphicRaised}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all hover:scale-105"
                  >
                    Create Student
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
