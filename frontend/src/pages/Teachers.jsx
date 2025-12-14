import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  Users,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Mail,
  Phone,
  Briefcase,
  Loader2,
  GraduationCap,
  BookOpen,
} from 'lucide-react';

// Neumorphism style objects
const neumorphicBase = { backgroundColor: '#e0e5ec', minHeight: '100vh' };
const neumorphicRaised = { backgroundColor: '#e0e5ec', boxShadow: '20px 20px 60px #bec3c9, -20px -20px 60px #ffffff' };
const neumorphicPressed = { backgroundColor: '#e0e5ec', boxShadow: 'inset 8px 8px 16px #bec3c9, inset -8px -8px 16px #ffffff' };
const neumorphicInset = { boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff' };

const Teachers = () => {
  const { user } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    employeeId: '',
    qualification: '',
    specialization: '',
    subjectIds: [],
  });

  // Admin and DOS can manage teachers
  const canManage = ['admin', 'dos'].includes(user?.role?.name);
  const isAdmin = user?.role?.name === 'admin';

  useEffect(() => {
    fetchTeachers();
    fetchSubjects();
  }, []);

  const fetchTeachers = async () => {
    try {
      const response = await api.get('/teachers');
      setTeachers(response.data.data.teachers || []);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await api.get('/subjects');
      setSubjects(response.data.data.subjects || []);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const handleAddTeacher = async (e) => {
    e.preventDefault();
    try {
      await api.post('/teachers', formData);
      setShowAddModal(false);
      resetForm();
      fetchTeachers();
    } catch (error) {
      console.error('Error adding teacher:', error);
      alert(error.response?.data?.message || 'Error adding teacher');
    }
  };

  const handleEditTeacher = async (e) => {
    e.preventDefault();
    try {
      const updateData = { ...formData };
      delete updateData.password;
      delete updateData.email;
      await api.put(`/teachers/${selectedTeacher.id}`, updateData);
      setShowEditModal(false);
      setSelectedTeacher(null);
      resetForm();
      fetchTeachers();
    } catch (error) {
      console.error('Error updating teacher:', error);
      alert(error.response?.data?.message || 'Error updating teacher');
    }
  };

  const handleDeleteTeacher = async (id) => {
    if (window.confirm('Are you sure you want to delete this teacher?')) {
      try {
        await api.delete(`/teachers/${id}`);
        fetchTeachers();
      } catch (error) {
        console.error('Error deleting teacher:', error);
        alert(error.response?.data?.message || 'Error deleting teacher');
      }
    }
  };

  const openEditModal = (teacher) => {
    setSelectedTeacher(teacher);
    setFormData({
      firstName: teacher.user?.firstName || '',
      lastName: teacher.user?.lastName || '',
      email: teacher.user?.email || '',
      password: '',
      phone: teacher.user?.phone || '',
      employeeId: teacher.employeeId || '',
      qualification: teacher.qualification || '',
      specialization: teacher.specialization || '',
      subjectIds: teacher.subjects?.map((s) => s.id) || [],
    });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      phone: '',
      employeeId: '',
      qualification: '',
      specialization: '',
      subjectIds: [],
    });
  };

  const filteredTeachers = teachers.filter(
    (teacher) =>
      teacher.user?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.user?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.employeeId?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="p-8" style={neumorphicBase}>
        <div className="flex items-center justify-center h-64">
          <div className="p-8 rounded-3xl" style={neumorphicRaised}>
            <div className="w-16 h-16 rounded-full flex items-center justify-center" style={neumorphicInset}>
              <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6" style={neumorphicBase}>
      {/* Neumorphic Header */}
      <div className="rounded-3xl p-8" style={neumorphicRaised}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl" style={neumorphicInset}>
              <GraduationCap className="w-8 h-8 text-indigo-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-700">Teachers</h1>
              <p className="text-gray-500 mt-1">Manage teaching staff and assignments</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search teachers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 pr-4 py-3 rounded-xl w-64 border-none outline-none text-gray-700"
                style={neumorphicInset}
              />
            </div>
            
            {canManage && (
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-xl transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Teacher
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl p-6" style={neumorphicRaised}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center" style={neumorphicInset}>
              <Users className="w-7 h-7 text-indigo-500" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Teachers</p>
              <p className="text-3xl font-bold text-gray-700">{teachers.length}</p>
            </div>
          </div>
        </div>
        
        <div className="rounded-2xl p-6" style={neumorphicRaised}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center" style={neumorphicInset}>
              <BookOpen className="w-7 h-7 text-teal-500" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Active Subjects</p>
              <p className="text-3xl font-bold text-gray-700">{subjects.length}</p>
            </div>
          </div>
        </div>
        
        <div className="rounded-2xl p-6" style={neumorphicRaised}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center" style={neumorphicInset}>
              <Briefcase className="w-7 h-7 text-amber-500" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Departments</p>
              <p className="text-3xl font-bold text-gray-700">
                {new Set(teachers.map((t) => t.specialization).filter(Boolean)).size}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Teachers Grid */}
      {filteredTeachers.length === 0 ? (
        <div className="rounded-3xl p-12 text-center" style={neumorphicRaised}>
          <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={neumorphicInset}>
            <Users className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No Teachers Found</h3>
          <p className="text-gray-500">
            {searchTerm ? 'Try a different search term' : 'Add your first teacher to get started'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeachers.map((teacher) => (
            <div key={teacher.id} className="rounded-2xl p-6" style={neumorphicRaised}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-lg"
                    style={{
                      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    }}
                  >
                    {teacher.user?.firstName?.[0]}
                    {teacher.user?.lastName?.[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-700">
                      {teacher.user?.firstName} {teacher.user?.lastName}
                    </h3>
                    <p className="text-sm text-gray-500">{teacher.employeeId}</p>
                  </div>
                </div>
                
                {canManage && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(teacher)}
                      className="p-2 rounded-lg transition-all"
                      style={neumorphicRaised}
                    >
                      <Edit2 className="w-4 h-4 text-indigo-500" />
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => handleDeleteTeacher(teacher.id)}
                        className="p-2 rounded-lg transition-all"
                        style={neumorphicRaised}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    )}
                  </div>
                )}
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-xl" style={neumorphicInset}>
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600 truncate">{teacher.user?.email}</span>
                </div>
                
                {teacher.user?.phone && (
                  <div className="flex items-center gap-3 p-3 rounded-xl" style={neumorphicInset}>
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">{teacher.user?.phone}</span>
                  </div>
                )}
                
                {teacher.specialization && (
                  <div className="flex items-center gap-3 p-3 rounded-xl" style={neumorphicInset}>
                    <Briefcase className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">{teacher.specialization}</span>
                  </div>
                )}
              </div>
              
              {teacher.subjects?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500 mb-2">Teaching Subjects</p>
                  <div className="flex flex-wrap gap-2">
                    {teacher.subjects.slice(0, 3).map((subject) => (
                      <span
                        key={subject.id}
                        className="px-3 py-1 text-xs font-medium rounded-full bg-indigo-100 text-indigo-600"
                      >
                        {subject.name}
                      </span>
                    ))}
                    {teacher.subjects.length > 3 && (
                      <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-600">
                        +{teacher.subjects.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Teacher Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto" style={{ ...neumorphicRaised, backgroundColor: '#e0e5ec' }}>
            <div className="p-6 border-b border-gray-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl" style={neumorphicInset}>
                    <Plus className="w-5 h-5 text-indigo-500" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-700">Add New Teacher</h2>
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
            
            <form onSubmit={handleAddTeacher} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">First Name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                    style={neumorphicInset}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                    style={neumorphicInset}
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                  style={neumorphicInset}
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Password</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                  style={neumorphicInset}
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                    style={neumorphicInset}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Employee ID</label>
                  <input
                    type="text"
                    value={formData.employeeId}
                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                    style={neumorphicInset}
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Qualification</label>
                <input
                  type="text"
                  value={formData.qualification}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                  style={neumorphicInset}
                  placeholder="e.g., M.Ed, B.Ed"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Specialization</label>
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                  style={neumorphicInset}
                  placeholder="e.g., Mathematics, Science"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Subjects</label>
                <select
                  multiple
                  value={formData.subjectIds}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      subjectIds: Array.from(e.target.selectedOptions, (opt) => opt.value),
                    })
                  }
                  className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                  style={neumorphicInset}
                >
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-400 mt-1">Hold Ctrl/Cmd to select multiple</p>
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
                  className="flex-1 px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-xl transition-colors"
                >
                  Add Teacher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Teacher Modal */}
      {showEditModal && selectedTeacher && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto" style={{ ...neumorphicRaised, backgroundColor: '#e0e5ec' }}>
            <div className="p-6 border-b border-gray-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl" style={neumorphicInset}>
                    <Edit2 className="w-5 h-5 text-indigo-500" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-700">Edit Teacher</h2>
                </div>
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedTeacher(null);
                    resetForm();
                  }}
                  className="p-2 rounded-xl transition-all"
                  style={neumorphicRaised}
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>
            
            <form onSubmit={handleEditTeacher} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">First Name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                    style={neumorphicInset}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                    style={neumorphicInset}
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Phone</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                  style={neumorphicInset}
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Employee ID</label>
                <input
                  type="text"
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                  style={neumorphicInset}
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Qualification</label>
                <input
                  type="text"
                  value={formData.qualification}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                  style={neumorphicInset}
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Specialization</label>
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                  style={neumorphicInset}
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2">Subjects</label>
                <select
                  multiple
                  value={formData.subjectIds}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      subjectIds: Array.from(e.target.selectedOptions, (opt) => opt.value),
                    })
                  }
                  className="w-full px-4 py-3 rounded-xl border-none outline-none text-gray-700"
                  style={neumorphicInset}
                >
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-400 mt-1">Hold Ctrl/Cmd to select multiple</p>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedTeacher(null);
                    resetForm();
                  }}
                  className="flex-1 px-6 py-3 font-semibold rounded-xl transition-all text-gray-600"
                  style={neumorphicRaised}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-xl transition-colors"
                >
                  Update Teacher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Teachers;
