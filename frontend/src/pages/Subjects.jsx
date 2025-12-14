import { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  BookOpen, Search, Plus, Edit2, Trash2, X,
  Award, Tag, CheckCircle, Filter, Hash, FileText
} from 'lucide-react';

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    credits: 1,
    type: 'mandatory',
    status: 'active',
  });

  // Neumorphic styles
  const neumorphicBase = { background: '#e0e5ec' };
  const neumorphicRaised = { boxShadow: '12px 12px 24px #bec3c9, -12px -12px 24px #ffffff' };
  const neumorphicPressed = { boxShadow: 'inset 6px 6px 12px #bec3c9, inset -6px -6px 12px #ffffff' };
  const neumorphicInset = { boxShadow: 'inset 4px 4px 8px #bec3c9, inset -4px -4px 8px #ffffff' };

  // Icon colors for variety
  const iconColors = [
    'from-indigo-400 to-indigo-600',
    'from-rose-400 to-rose-600',
    'from-emerald-400 to-emerald-600',
    'from-violet-400 to-violet-600',
    'from-amber-400 to-amber-600',
    'from-cyan-400 to-cyan-600',
    'from-orange-400 to-orange-600',
    'from-pink-400 to-pink-600',
  ];

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const response = await api.get('/subjects');
      setSubjects(response.data.data.subjects || []);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingSubject) {
        await api.put(`/subjects/${editingSubject.id}`, formData);
      } else {
        await api.post('/subjects', formData);
      }
      fetchSubjects();
      closeModal();
    } catch (error) {
      console.error('Error saving subject:', error);
      alert(error.response?.data?.message || 'Error saving subject');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this subject?')) return;
    try {
      await api.delete(`/subjects/${id}`);
      fetchSubjects();
    } catch (error) {
      console.error('Error deleting subject:', error);
      alert(error.response?.data?.message || 'Error deleting subject');
    }
  };

  const openEditModal = (subject) => {
    setEditingSubject(subject);
    setFormData({
      name: subject.name,
      code: subject.code,
      description: subject.description || '',
      credits: subject.credits,
      type: subject.type,
      status: subject.status,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingSubject(null);
    setFormData({
      name: '',
      code: '',
      description: '',
      credits: 1,
      type: 'mandatory',
      status: 'active',
    });
  };

  const filteredSubjects = subjects.filter(
    (subject) =>
      subject.name.toLowerCase().includes(search.toLowerCase()) ||
      subject.code.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen -m-6 p-6 flex items-center justify-center" style={neumorphicBase}>
        <div className="w-20 h-20 rounded-full flex items-center justify-center" style={neumorphicRaised}>
          <div className="w-12 h-12 rounded-full border-4 border-indigo-200 animate-spin border-t-indigo-500"></div>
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
                className="w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br from-indigo-400 to-indigo-600"
                style={neumorphicRaised}
              >
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Curriculum Management</p>
                <h1 className="text-3xl font-bold text-gray-800">Subjects</h1>
                <p className="text-gray-500 mt-1">Manage academic subjects and curriculum</p>
              </div>
            </div>
            <button 
              onClick={() => setShowModal(true)} 
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all hover:scale-105"
              style={neumorphicRaised}
            >
              <Plus className="w-5 h-5" /> Add Subject
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="rounded-2xl p-6" style={neumorphicRaised}>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search subjects by name or code..."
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
            <span className="font-medium">{filteredSubjects.length} subjects found</span>
            <span className="w-1.5 h-1.5 rounded-full" style={neumorphicRaised}></span>
            <span>{subjects.filter(s => s.status === 'active').length} active</span>
            <span className="w-1.5 h-1.5 rounded-full" style={neumorphicRaised}></span>
            <span>{subjects.filter(s => s.type === 'mandatory').length} mandatory</span>
          </div>
        </div>

        {/* Subjects Grid */}
        {filteredSubjects.length === 0 ? (
          <div className="rounded-2xl p-12 text-center" style={neumorphicRaised}>
            <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={neumorphicPressed}>
              <BookOpen className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Subjects Found</h3>
            <p className="text-gray-500 mb-6">
              {search ? 'Try adjusting your search criteria' : 'Get started by adding your first subject'}
            </p>
            {!search && (
              <button 
                onClick={() => setShowModal(true)} 
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all hover:scale-105"
                style={neumorphicRaised}
              >
                <Plus className="w-5 h-5" /> Add First Subject
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredSubjects.map((subject, index) => {
              const colorGradient = iconColors[index % iconColors.length];
              const isHovered = hoveredCard === subject.id;
              
              return (
                <div
                  key={subject.id}
                  className="rounded-2xl p-6 transition-all duration-300 cursor-pointer"
                  style={isHovered ? neumorphicPressed : neumorphicRaised}
                  onMouseEnter={() => setHoveredCard(subject.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${colorGradient} flex items-center justify-center shadow-lg`}>
                        <BookOpen className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-gray-800">{subject.name}</h3>
                        <p className="text-gray-500 flex items-center gap-1">
                          <Hash className="w-3 h-3" />
                          {subject.code}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEditModal(subject)}
                        className="p-2 text-gray-400 hover:text-indigo-600 rounded-xl transition-all hover:scale-110"
                        style={neumorphicRaised}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(subject.id)}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-xl transition-all hover:scale-110"
                        style={neumorphicRaised}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2 min-h-[40px]">
                    {subject.description || 'No description available'}
                  </p>
                  
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-700">
                      <Award className="w-3 h-3" />
                      {subject.credits} {subject.credits === 1 ? 'Credit' : 'Credits'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-full ${
                        subject.type === 'mandatory'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      <Tag className="w-3 h-3" />
                      {subject.type}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-full ${
                        subject.status === 'active'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      <CheckCircle className="w-3 h-3" />
                      {subject.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Enhanced Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div 
              className="rounded-3xl w-full max-w-md overflow-hidden"
              style={{ ...neumorphicRaised, background: '#e0e5ec' }}
            >
              <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-xl font-bold text-white">
                      {editingSubject ? 'Edit Subject' : 'Add New Subject'}
                    </h2>
                  </div>
                  <button
                    onClick={closeModal}
                    className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Subject Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl outline-none transition-all text-gray-700"
                    style={{ ...neumorphicInset, background: '#e0e5ec' }}
                    placeholder="e.g., Mathematics"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Subject Code</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="w-full px-4 py-3 rounded-xl outline-none transition-all text-gray-700 font-mono"
                    style={{ ...neumorphicInset, background: '#e0e5ec' }}
                    placeholder="e.g., MATH101"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl outline-none transition-all text-gray-700 min-h-[100px] resize-none"
                    style={{ ...neumorphicInset, background: '#e0e5ec' }}
                    placeholder="Brief description of the subject"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Credits</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={formData.credits}
                      onChange={(e) => setFormData({ ...formData, credits: parseInt(e.target.value) })}
                      className="w-full px-4 py-3 rounded-xl outline-none transition-all text-gray-700"
                      style={{ ...neumorphicInset, background: '#e0e5ec' }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl outline-none transition-all text-gray-700"
                      style={{ ...neumorphicInset, background: '#e0e5ec' }}
                    >
                      <option value="mandatory">Mandatory</option>
                      <option value="elective">Elective</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl outline-none transition-all text-gray-700"
                    style={{ ...neumorphicInset, background: '#e0e5ec' }}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button" 
                    onClick={closeModal} 
                    className="flex-1 px-6 py-3 rounded-xl font-semibold text-gray-600 transition-all hover:scale-105"
                    style={neumorphicRaised}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all hover:scale-105"
                    style={neumorphicRaised}
                  >
                    {editingSubject ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Subjects;