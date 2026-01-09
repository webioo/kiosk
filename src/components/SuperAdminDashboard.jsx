import React, { useState } from 'react';
import { ArrowLeft, UserPlus, Users, FileText, CheckCircle, XCircle, Shield, LogOut, Trash2, Key, Edit, UserX, AlertCircle, Clock, MapPin, User as UserIcon, Camera, LayoutDashboard, RotateCcw } from 'lucide-react';
import { getDepartmentIcon, getPriorityColor, getStatusColor } from '../utils/categoryDetection';
import { departments } from '../data/initialOfficers';
import { formatDate } from '../utils/dateUtils';

// Super Admin Credentials
const SUPER_ADMIN = {
  username: 'superadmin',
  password: 'admin@2025'
};

const SuperAdminDashboard = ({
  officers,
  complaints,
  onBack,
  onCreateOfficer,
  onApproveCategoryChange,
  onDeleteOfficer,
  onResetPassword,
  onReassignComplaint,
  onUpdateComplaint
}) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState('complaints'); // Default to 'complaints' to show all complaints first
  const [showCreateOfficer, setShowCreateOfficer] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [adminRemark, setAdminRemark] = useState('');
  const [newOfficer, setNewOfficer] = useState({
    name: '',
    department: '',
    username: '',
    password: ''
  });

  const handleLogin = (e) => {
    e.preventDefault();

    if (username === SUPER_ADMIN.username && password === SUPER_ADMIN.password) {
      setIsLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('Invalid username or password. Access denied!');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername('');
    setPassword('');
    setActiveTab('overview');
  };

  // Statistics
  const stats = {
    totalComplaints: complaints.length,
    pending: complaints.filter(c => c.status === 'pending').length,
    inProgress: complaints.filter(c => c.status === 'in-progress').length,
    resolved: complaints.filter(c => c.status === 'resolved').length,
    totalOfficers: officers.length,
    categoryChangeRequests: complaints.filter(c => c.categoryChangeRequest).length
  };

  // Department distribution
  const deptDistribution = departments.map(dept => ({
    ...dept,
    count: complaints.filter(c => c.category === dept.value).length
  }));

  const handleCreateOfficer = (e) => {
    e.preventDefault();

    if (!newOfficer.name || !newOfficer.department || !newOfficer.username || !newOfficer.password) {
      alert('Please fill all fields!');
      return;
    }

    // Check if username already exists
    if (officers.find(o => o.username === newOfficer.username)) {
      alert('Username already exists!');
      return;
    }

    onCreateOfficer({
      id: `officer${officers.length + 1}`,
      name: newOfficer.name,
      department: newOfficer.department,
      username: newOfficer.username,
      password: newOfficer.password,
      activeComplaints: 0
    });

    setNewOfficer({ name: '', department: '', username: '', password: '' });
    setShowCreateOfficer(false);
    alert('✅ Officer created successfully!');
  };

  const handleApproveCategoryChange = (complaint, newCategory) => {
    onApproveCategoryChange(complaint.id, newCategory);
    alert('✅ Category changed and complaint reassigned!');
  };

  const handleRejectCategoryChange = (complaintId) => {
    onApproveCategoryChange(complaintId, null); // Pass null to reject
    alert('❌ Category change request rejected!');
  };

  // Delete Officer
  const handleDeleteOfficer = (officerId, officerName) => {
    if (window.confirm(`⚠️ Are you sure you want to delete officer "${officerName}"?\n\nThis action cannot be undone!`)) {
      onDeleteOfficer(officerId);
      alert(`✅ Officer "${officerName}" deleted successfully!`);
    }
  };

  // Reset Password
  const handleResetPassword = (officerId, officerName) => {
    const newPassword = prompt(`Reset password for "${officerName}"\n\nEnter new password:`);
    if (newPassword && newPassword.trim()) {
      onResetPassword(officerId, newPassword.trim());
      alert(`✅ Password reset successfully for "${officerName}"!\n\nNew password: ${newPassword.trim()}`);
    } else if (newPassword !== null) {
      alert('❌ Password cannot be empty!');
    }
  };

  // Reassign Complaint
  const handleReassignComplaint = (complaintId, currentOfficer) => {
    const complaint = complaints.find(c => c.id === complaintId);
    if (!complaint) return;

    const selectElement = document.getElementById(`reassign-${complaintId}`);
    const newOfficerId = selectElement?.value;

    if (!newOfficerId || newOfficerId === currentOfficer) {
      alert('Please select a different officer!');
      return;
    }

    const newOfficer = officers.find(o => o.id === newOfficerId);
    onReassignComplaint(complaintId, newOfficerId, newOfficer.name);
    alert(`✅ Complaint reassigned to ${newOfficer.name}!`);
  };

  // Admin Resolve Complaint
  const handleAdminResolveComplaint = (complaint, newStatus) => {
    if (!adminRemark.trim()) {
      alert('❌ Remark is mandatory! Please add a remark before updating status.');
      return;
    }

    const updatedRemarks = [
      ...complaint.remarks,
      {
        by: 'superadmin',
        byName: 'Super Admin',
        text: adminRemark,
        timestamp: new Date().toISOString(),
        statusChange: `${complaint.status} → ${newStatus}`
      }
    ];

    onUpdateComplaint(complaint.id, {
      status: newStatus,
      remarks: updatedRemarks
    });

    setAdminRemark('');
    setSelectedComplaint(null);
    alert(`✅ Complaint status updated to "${newStatus}" successfully!`);
  };

  // Login Screen
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 relative overflow-hidden">
        {/* Background Orbs */}
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-purple-500/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-500/10 rounded-full blur-[120px]"></div>

        <button
          onClick={onBack}
          className="absolute top-8 left-8 group flex items-center gap-3 text-slate-400 hover:text-white transition-colors"
        >
          <div className="bg-slate-800 p-2 rounded-xl group-hover:bg-slate-700 transition-colors">
            <ArrowLeft size={20} />
          </div>
          <span className="font-bold text-xs tracking-widest uppercase">Portal Home</span>
        </button>

        <div className="max-w-md w-full relative z-10">
          <div className="bg-slate-900/50 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl p-10 border border-white/5">
            <div className="text-center mb-10">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 w-24 h-24 rounded-3xl rotate-12 flex items-center justify-center mx-auto mb-8 shadow-2xl">
                <Shield size={48} className="text-white -rotate-12" />
              </div>
              <h1 className="text-4xl font-black text-white mb-2 tracking-tight">Backend Dash</h1>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-1">Administrative Access Only</p>
              <div className="w-12 h-1 bg-indigo-500 mx-auto mt-4 rounded-full"></div>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-slate-400 font-bold mb-3 text-xs uppercase tracking-[0.2em]">
                  Username • उपयोगकर्ता
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-800/50 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="admin_id"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-3 text-xs uppercase tracking-[0.2em]">
                  Password • पासवर्ड
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-800/50 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>

              {loginError && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-2xl text-sm font-bold flex items-center gap-3">
                  <AlertCircle size={18} />
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-5 rounded-2xl text-lg font-black tracking-widest uppercase shadow-[0_20px_40px_rgba(79,70,229,0.3)] transition-all active:scale-95 flex items-center justify-center gap-3"
              >
                Enter Dashboard
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex font-sans">
      {/* Sidebar - Pro Backend Look */}
      <aside className="w-72 bg-slate-900 text-white flex flex-col fixed inset-y-0 z-50">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="bg-indigo-600 p-2 rounded-xl">
              <Shield size={24} />
            </div>
            <div>
              <p className="font-black text-lg leading-none">RuralAI</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Admin Panel</p>
            </div>
          </div>

          <nav className="space-y-2">
            {[
              { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
              { id: 'complaints', icon: AlertCircle, label: 'Complaints' },
              { id: 'officers', icon: Users, label: 'Officers' },
              { id: 'categoryChanges', icon: RotateCcw, label: 'Requests' }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                  activeTab === item.id 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <item.icon size={20} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-8">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm text-rose-400 hover:bg-rose-500/10 transition-all"
          >
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-72 bg-[#f8fafc] min-h-screen">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-10 py-6 sticky top-0 z-40 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-slate-900">
              {activeTab === 'overview' && 'System Overview'}
              {activeTab === 'complaints' && 'Complaint Management'}
              {activeTab === 'officers' && 'Officer Directory'}
              {activeTab === 'categoryChanges' && 'Reassignment Requests'}
            </h2>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Dashboard / {activeTab}</p>
          </div>

          <button
            onClick={onBack}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold text-sm bg-slate-100 px-4 py-2 rounded-xl transition-colors"
          >
            <ArrowLeft size={16} />
            Portal Home
          </button>
        </header>

        <div className="p-10 max-w-7xl mx-auto">
          {/* Dashboard Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {[
              { label: 'Total Volume', value: stats.totalComplaints, icon: FileText, color: 'indigo' },
              { label: 'Pending', value: stats.pending, icon: Clock, color: 'amber' },
              { label: 'Success Rate', value: `${Math.round((stats.resolved / (stats.totalComplaints || 1)) * 100)}%`, icon: CheckCircle, color: 'emerald' },
              { label: 'Active Force', value: stats.totalOfficers, icon: Users, color: 'blue' }
            ].map((stat, i) => (
              <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
                <div className={`w-12 h-12 rounded-2xl bg-${stat.color}-50 flex items-center justify-center text-${stat.color}-600 mb-4`}>
                  <stat.icon size={24} />
                </div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-3xl font-black text-slate-900">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Dynamic Content */}
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                    <h3 className="text-xl font-black text-slate-900 mb-8">Department Distribution</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {deptDistribution.map(dept => (
                        <div key={dept.value} className="bg-slate-50 p-6 rounded-2xl border border-slate-100 group hover:border-indigo-200 transition-colors">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="text-3xl bg-white w-12 h-12 rounded-xl flex items-center justify-center shadow-sm">{dept.icon}</div>
                              <div>
                                <p className="font-bold text-slate-900">{dept.label}</p>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{dept.count} Units</p>
                              </div>
                            </div>
                            <div className="text-2xl font-black text-indigo-600">{dept.count}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                    <h3 className="text-xl font-black text-slate-900 mb-8">System Health</h3>
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Database</span>
                        <span className="text-xs font-black text-emerald-500 uppercase">Connected</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full w-[98%]"></div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">AI Engine</span>
                        <span className="text-xs font-black text-emerald-500 uppercase">Operational</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full w-[92%]"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'complaints' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-black text-slate-900">Case Archive</h3>
                  <div className="bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-100">
                    <span className="text-indigo-600 text-xs font-black uppercase tracking-widest">{complaints.length} Total Records</span>
                  </div>
                </div>

                {complaints.length === 0 ? (
                  <div className="bg-white rounded-[2.5rem] p-20 text-center border border-slate-200 border-dashed">
                    <FileText size={48} className="text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-500 font-bold">No active complaints in the system</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6">
                    {complaints.map(complaint => {
                      const assignedOfficer = officers.find(o => o.id === complaint.assignedOfficer);
                      const isSelected = selectedComplaint === complaint.id;

                      return (
                        <div key={complaint.id} className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm hover:border-indigo-200 transition-all group">
                          <div className="flex flex-col md:flex-row gap-8">
                            <div className="bg-slate-50 w-20 h-20 rounded-2xl flex flex-shrink-0 items-center justify-center text-4xl shadow-sm border border-slate-100">
                              {getDepartmentIcon(complaint.category)}
                            </div>
                            
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-3 mb-4">
                                <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white ${getStatusColor(complaint.status)} shadow-lg shadow-current/20`}>
                                  {complaint.status}
                                </span>
                                <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white ${getPriorityColor(complaint.priority)} shadow-lg shadow-current/20`}>
                                  {complaint.priority}
                                </span>
                                <span className="ml-auto text-[10px] font-bold text-slate-400 uppercase tracking-widest">UID: #{complaint.id}</span>
                              </div>

                              <h4 className="text-2xl font-black text-slate-900 mb-6 group-hover:text-indigo-600 transition-colors leading-tight">
                                {complaint.title}
                              </h4>

                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-2xl">
                                  <UserIcon size={16} className="text-slate-400" />
                                  <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Citizen</p>
                                    <p className="font-bold text-slate-900 text-xs">{complaint.user}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-2xl">
                                  <MapPin size={16} className="text-slate-400" />
                                  <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</p>
                                    <p className="font-bold text-slate-900 text-xs truncate max-w-[100px]">{complaint.location}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-2xl">
                                  <Users size={16} className="text-slate-400" />
                                  <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Officer</p>
                                    <p className="font-bold text-slate-900 text-xs">{assignedOfficer?.name || 'Unassigned'}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-2xl">
                                  <Clock size={16} className="text-slate-400" />
                                  <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</p>
                                    <p className="font-bold text-slate-900 text-xs">{formatDate(complaint.timestamp)}</p>
                                  </div>
                                </div>
                              </div>

                              <div className="flex gap-4">
                                <button
                                  onClick={() => setSelectedComplaint(isSelected ? null : complaint.id)}
                                  className="bg-slate-900 text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all active:scale-95"
                                >
                                  {isSelected ? 'Close Controls' : 'Access Controls'}
                                </button>
                                {complaint.photo && complaint.photo.startsWith('data:image') && (
                                  <div className="bg-indigo-50 px-4 py-3 rounded-xl border border-indigo-100 text-indigo-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                    <Camera size={14} />
                                    Image Attached
                                  </div>
                                )}
                              </div>

                              {/* Action Interface */}
                              {isSelected && (
                                <div className="mt-8 pt-8 border-t border-slate-100 space-y-8 animate-in slide-in-from-top-4 duration-300">
                                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    {/* Reassignment */}
                                    <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Strategic Reassignment</p>
                                      <div className="flex gap-2">
                                        <select
                                          id={`reassign-${complaint.id}`}
                                          className="flex-1 bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                          defaultValue={complaint.assignedOfficer}
                                        >
                                          {officers.map(officer => (
                                            <option key={officer.id} value={officer.id}>
                                              {officer.name} ({officer.department})
                                            </option>
                                          ))}
                                        </select>
                                        <button
                                          onClick={() => handleReassignComplaint(complaint.id, complaint.assignedOfficer)}
                                          className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all hover:bg-indigo-500 active:scale-95"
                                        >
                                          Commit
                                        </button>
                                      </div>
                                    </div>

                                    {/* Resolution */}
                                    <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Admin Override Resolution</p>
                                      <div className="space-y-4">
                                        <textarea
                                          value={adminRemark}
                                          onChange={(e) => setAdminRemark(e.target.value)}
                                          className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                          rows="2"
                                          placeholder="Administrative remark required..."
                                        />
                                        <div className="flex gap-3">
                                          <button
                                            onClick={() => handleAdminResolveComplaint(complaint, 'in-progress')}
                                            className="flex-1 bg-blue-600 text-white py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-500"
                                          >
                                            Set In-Progress
                                          </button>
                                          <button
                                            onClick={() => handleAdminResolveComplaint(complaint, 'resolved')}
                                            className="flex-1 bg-emerald-600 text-white py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500"
                                          >
                                            Force Resolve
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Evidence Display */}
                                  {complaint.photo && complaint.photo.startsWith('data:image') && (
                                    <div className="rounded-[2.5rem] overflow-hidden border border-slate-200 shadow-2xl aspect-video max-w-2xl mx-auto">
                                      <img src={complaint.photo} alt="Case Evidence" className="w-full h-full object-cover" />
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Officers Tab */}
            {activeTab === 'officers' && (
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-black text-slate-900">Force Directory</h3>
                  <button
                    onClick={() => setShowCreateOfficer(!showCreateOfficer)}
                    className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-500 transition-all active:scale-95 flex items-center gap-3"
                  >
                    <UserPlus size={20} />
                    Recruit Officer
                  </button>
                </div>

                {showCreateOfficer && (
                  <form onSubmit={handleCreateOfficer} className="bg-white p-10 rounded-[2.5rem] border border-indigo-100 shadow-xl shadow-indigo-900/5 animate-in zoom-in-95 duration-300">
                    <h4 className="text-xl font-black text-slate-900 mb-8">New Personnel Enrolment</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Official Name</label>
                        <input
                          type="text"
                          value={newOfficer.name}
                          onChange={(e) => setNewOfficer({ ...newOfficer, name: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          placeholder="e.g. John Smith"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Division Assignment</label>
                        <select
                          value={newOfficer.department}
                          onChange={(e) => setNewOfficer({ ...newOfficer, department: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          required
                        >
                          <option value="">Select Department</option>
                          {departments.map(dept => (
                            <option key={dept.value} value={dept.value}>{dept.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Access Username</label>
                        <input
                          type="text"
                          value={newOfficer.username}
                          onChange={(e) => setNewOfficer({ ...newOfficer, username: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          placeholder="badge_id"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Security Key</label>
                        <input
                          type="password"
                          value={newOfficer.password}
                          onChange={(e) => setNewOfficer({ ...newOfficer, password: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 font-bold text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          placeholder="••••••••"
                          required
                        />
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <button type="submit" className="flex-1 bg-indigo-600 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-indigo-500 transition-all">Complete Enrolment</button>
                      <button type="button" onClick={() => setShowCreateOfficer(false)} className="px-10 bg-slate-100 text-slate-500 py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-all">Abort</button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {officers.map(officer => {
                    const dept = departments.find(d => d.value === officer.department);
                    return (
                      <div key={officer.id} className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm hover:border-indigo-200 transition-all group">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-2xl shadow-sm text-indigo-600">
                            {dept?.icon || '👤'}
                          </div>
                          <div>
                            <h4 className="text-lg font-black text-slate-900 leading-tight">{officer.name}</h4>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{dept?.label || 'General'}</p>
                          </div>
                        </div>
                        
                        <div className="space-y-3 mb-8">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-400 uppercase tracking-widest">Active Cases</span>
                            <span className="font-black text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">{officer.activeComplaints || 0}</span>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-400 uppercase tracking-widest">Badge ID</span>
                            <span className="font-bold text-slate-600">{officer.username}</span>
                          </div>
                        </div>

                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => handleResetPassword(officer.id, officer.name)}
                            className="flex-1 bg-slate-900 text-white py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800"
                          >
                            Reset Pin
                          </button>
                          <button 
                            onClick={() => handleDeleteOfficer(officer.id, officer.name)}
                            className="bg-rose-50 text-rose-500 p-3 rounded-xl hover:bg-rose-500 hover:text-white transition-colors"
                          >
                            <UserX size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Category Changes Tab */}
            {activeTab === 'categoryChanges' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-black text-slate-900">Strategic Requests</h3>
                  <div className="bg-purple-50 px-4 py-2 rounded-xl border border-purple-100">
                    <span className="text-purple-600 text-xs font-black uppercase tracking-widest">{stats.categoryChangeRequests} Pending Requests</span>
                  </div>
                </div>

                {stats.categoryChangeRequests === 0 ? (
                  <div className="bg-white rounded-[2.5rem] p-20 text-center border border-slate-200 border-dashed">
                    <CheckCircle size={48} className="text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-500 font-bold">All reassignment requests processed</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6">
                    {complaints.filter(c => c.categoryChangeRequest).map(complaint => (
                      <div key={complaint.id} className="bg-white rounded-[2.5rem] p-10 border border-purple-200 shadow-lg shadow-purple-900/5">
                        <div className="flex flex-col md:flex-row gap-10">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-6">
                              <div className="bg-purple-100 text-purple-600 p-2 rounded-xl"><AlertCircle size={20} /></div>
                              <span className="text-[10px] font-black text-purple-600 uppercase tracking-widest">Reassignment Request</span>
                            </div>
                            
                            <h4 className="text-2xl font-black text-slate-900 mb-2">{complaint.title}</h4>
                            <p className="text-slate-500 text-sm mb-8 leading-relaxed">Requested by <span className="font-bold text-slate-700">{complaint.categoryChangeRequest.officerName}</span></p>

                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Reason for Request</p>
                              <p className="text-slate-700 font-medium italic">"{complaint.categoryChangeRequest.reason}"</p>
                            </div>

                            <div className="flex gap-4">
                              {departments.map(dept => (
                                <button
                                  key={dept.value}
                                  onClick={() => handleApproveCategoryChange(complaint, dept.value)}
                                  className="flex-1 bg-white border border-slate-200 hover:border-indigo-500 hover:text-indigo-600 p-4 rounded-2xl transition-all group"
                                >
                                  <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">{dept.icon}</div>
                                  <p className="text-[10px] font-black uppercase tracking-tight">{dept.label}</p>
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="md:w-64 flex flex-col gap-4">
                            <button
                              onClick={() => handleRejectCategoryChange(complaint.id)}
                              className="w-full bg-rose-50 text-rose-600 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all"
                            >
                              Deny Request
                            </button>
                            <div className="mt-auto text-right">
                              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Request Date</p>
                              <p className="text-xs font-bold text-slate-500">{formatDate(complaint.categoryChangeRequest.timestamp)}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default SuperAdminDashboard;
