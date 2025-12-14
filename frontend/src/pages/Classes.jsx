import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  BookOpen, Plus, Users, Calendar, GraduationCap, 
  ArrowRight, X, Edit2, Trash2, Search, Filter
} from 'lucide-react';

const Classes = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const role = user?.role?.name;
  const canManage = ['admin', 'dos'].includes(role);
  
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    section: '',
    grade: '',
    academicYear: new Date().getFullYear().toString(),
    room: '',
    capacity: 30,
    classTeacherId: '',
  });

  useEffect(() => {
    fetchClasses();
    if (canManage) {
      fetchTeachers();
    }
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await api.get('/classes');
      setClasses(response.data.data.classes || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const response = await api.get('/teachers');
      setTeachers(response.data.data.teachers || []);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Clean up the data - convert empty strings to null for optional UUID fields
      const submitData = {
        ...formData,
        classTeacherId: formData.classTeacherId || null,
        section: formData.section || null,
        room: formData.room || null,
      };
      
      if (editingClass) {
        await api.put(`/classes/${editingClass.id}`, submitData);
      } else {
        await api.post('/classes', submitData);
      }
      fetchClasses();
      closeModal();
    } catch (error) {
      console.error('Error saving class:', error);
      alert(error.response?.data?.message || 'Error saving class');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this class?')) return;
    try {
      await api.delete(`/classes/${id}`);
      fetchClasses();
    } catch (error) {
      console.error('Error deleting class:', error);
      alert(error.response?.data?.message || 'Error deleting class');
    }
  };

  const openEditModal = (cls) => {
    setEditingClass(cls);
    setFormData({
      name: cls.name,
      section: cls.section || '',
      grade: cls.grade,
      academicYear: cls.academicYear,
      room: cls.room || '',
      capacity: cls.capacity || 30,
      classTeacherId: cls.classTeacherId || '',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingClass(null);
    setFormData({
      name: '',
      section: '',
      grade: '',
      academicYear: new Date().getFullYear().toString(),
      room: '',
      capacity: 30,
      classTeacherId: '',
    });
  };

  const filteredClasses = classes.filter(
    (cls) =>
      cls.name.toLowerCase().includes(search.toLowerCase()) ||
      cls.grade?.toString().includes(search)
  );

  // Neumorphic styles
  const neumorphicBase = {
    background: '#e0e5ec',
  };
  
  const neumorphicRaised = {
    boxShadow: '12px 12px 24px #bec3c9, -12px -12px 24px #ffffff',
  };
  
  const neumorphicPressed = {
    boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff',
  };

  const neumorphicInset = {
    boxShadow: 'inset 4px 4px 8px #bec3c9, inset -4px -4px 8px #ffffff',
  };

  // Icon colors for variety
  const iconColors = [
    'from-amber-400 to-amber-600',
    'from-rose-400 to-rose-600',
    'from-emerald-400 to-emerald-600',
    'from-violet-400 to-violet-600',
    'from-cyan-400 to-cyan-600',
    'from-orange-400 to-orange-600',
  ];

  if (loading) {
    return (
      <div className="min-h-screen -m-6 p-6 flex items-center justify-center" style={neumorphicBase}>
        <div 
          className="w-20 h-20 rounded-full flex items-center justify-center"
          style={neumorphicRaised}
        >
          <div className="w-12 h-12 rounded-full border-4 border-amber-200 animate-spin border-t-amber-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen -m-6 p-6" style={neumorphicBase}>
      <div className="space-y-8">
        {/* Neumorphic Header */}
        <div 
          className="rounded-3xl p-8 transition-all duration-300"
          style={neumorphicRaised}
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-5">
              <div 
                className="w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br from-amber-400 to-amber-600"
                style={neumorphicRaised}
              >
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Class Management</p>
                <h1 className="text-3xl font-bold text-gray-800">Classes</h1>
                <p className="text-gray-500 mt-1">Manage and organize class schedules</p>
              </div>
            </div>
            {canManage && (
              <button 
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-amber-500 to-amber-600 transition-all duration-300 hover:scale-105"
                style={neumorphicRaised}
              >
                <Plus className="w-5 h-5" /> Add Class
              </button>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="rounded-2xl p-6" style={neumorphicRaised}>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search classes by name or grade..."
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
            <span className="font-medium">{filteredClasses.length} classes found</span>
          </div>
        </div>

        {/* Classes Grid */}
        {filteredClasses.length === 0 ? (
          <div 
            className="rounded-2xl p-12 text-center transition-all duration-300"
            style={neumorphicRaised}
          >
            <div 
              className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
              style={neumorphicPressed}
            >
              <BookOpen className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Classes Found</h3>
            <p className="text-gray-500 mb-6">
              {search ? 'Try adjusting your search criteria' : 'Get started by adding your first class'}
            </p>
            {canManage && !search && (
              <button 
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-amber-500 to-amber-600 transition-all duration-300 hover:scale-105"
                style={neumorphicRaised}
              >
                <Plus className="w-5 h-5" /> Add First Class
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClasses.map((cls, index) => {
              const colorGradient = iconColors[index % iconColors.length];
              const isHovered = hoveredCard === cls.id;
              
              return (
                <div 
                  key={cls.id} 
                  className="rounded-2xl p-6 transition-all duration-300 cursor-pointer"
                  style={isHovered ? neumorphicPressed : neumorphicRaised}
                  onMouseEnter={() => setHoveredCard(cls.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                  onClick={() => navigate(`/classes/${cls.id}`)}
                >
                  <div className="flex items-start justify-between mb-5">
                    <div 
                      className={`w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br ${colorGradient} shadow-lg`}
                    >
                      <BookOpen className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span 
                        className="px-3 py-1.5 rounded-full text-xs font-semibold text-gray-600"
                        style={neumorphicInset}
                      >
                        Grade {cls.grade}
                      </span>
                      {canManage && (
                        <div className="flex gap-1">
                          <button
                            onClick={(e) => { e.stopPropagation(); openEditModal(cls); }}
                            className="p-2 text-gray-400 hover:text-amber-600 rounded-lg transition-all hover:scale-110"
                            style={neumorphicRaised}
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDelete(cls.id); }}
                            className="p-2 text-gray-400 hover:text-red-600 rounded-lg transition-all hover:scale-110"
                            style={neumorphicRaised}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-800 mb-4">{cls.name}</h3>
                  
                  <div className="space-y-3 mb-5">
                    <div className="flex items-center gap-3 text-gray-500">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={neumorphicInset}
                      >
                        <GraduationCap className="w-4 h-4 text-gray-500" />
                      </div>
                      <span className="text-sm">Section {cls.section}</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-500">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={neumorphicInset}
                      >
                        <Calendar className="w-4 h-4 text-gray-500" />
                      </div>
                      <span className="text-sm">{cls.academicYear}</span>
                    </div>
                    {cls.classTeacher && (
                      <div className="flex items-center gap-3 text-gray-500">
                        <div 
                          className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={neumorphicInset}
                        >
                          <Users className="w-4 h-4 text-gray-500" />
                        </div>
                        <span className="text-sm">
                          {cls.classTeacher.user?.firstName} {cls.classTeacher.user?.lastName}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div 
                    className="flex items-center justify-between pt-4 border-t border-gray-300"
                  >
                    <div className="flex items-center gap-2 text-gray-500">
                      <Users className="w-4 h-4" />
                      <span className="text-sm font-medium">{cls.students?.length || 0} Students</span>
                    </div>
                    <div 
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${isHovered ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-white' : ''}`}
                      style={isHovered ? {} : neumorphicRaised}
                    >
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div 
            className="w-full max-w-lg rounded-3xl p-8 max-h-[90vh] overflow-y-auto"
            style={{ ...neumorphicRaised, backgroundColor: '#e0e5ec' }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingClass ? 'Edit Class' : 'Add New Class'}
              </h2>
              <button
                onClick={closeModal}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-600 transition-all"
                style={neumorphicRaised}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Class Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                    style={{ ...neumorphicInset, background: '#e0e5ec' }}
                    placeholder="e.g., Class 1A"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Section</label>
                  <input
                    type="text"
                    value={formData.section}
                    onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                    style={{ ...neumorphicInset, background: '#e0e5ec' }}
                    placeholder="e.g., A"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Grade *</label>
                  <select
                    required
                    value={formData.grade}
                    onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                    style={{ ...neumorphicInset, background: '#e0e5ec' }}
                  >
                    <option value="">Select Grade</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
                      <option key={g} value={g}>Grade {g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Academic Year *</label>
                  <input
                    type="text"
                    required
                    value={formData.academicYear}
                    onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                    style={{ ...neumorphicInset, background: '#e0e5ec' }}
                    placeholder="e.g., 2025"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Room</label>
                  <input
                    type="text"
                    value={formData.room}
                    onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                    style={{ ...neumorphicInset, background: '#e0e5ec' }}
                    placeholder="e.g., Room 101"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Capacity</label>
                  <input
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 30 })}
                    className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                    style={{ ...neumorphicInset, background: '#e0e5ec' }}
                    placeholder="30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Class Teacher</label>
                <select
                  value={formData.classTeacherId}
                  onChange={(e) => setFormData({ ...formData, classTeacherId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl outline-none text-gray-700"
                  style={{ ...neumorphicInset, background: '#e0e5ec' }}
                >
                  <option value="">Select Teacher (Optional)</option>
                  {teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.user?.firstName} {teacher.user?.lastName}
                    </option>
                  ))}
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
                  className="flex-1 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-amber-500 to-amber-600 transition-all hover:scale-105"
                >
                  {editingClass ? 'Update Class' : 'Create Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Classes;
