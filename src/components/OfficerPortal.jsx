import React, { useState } from 'react';
import { ArrowLeft, LogOut, User, Clock, CheckCircle, AlertCircle, RotateCcw, Camera, MapPin } from 'lucide-react';
import { getDepartmentIcon, getPriorityColor, getStatusColor } from '../utils/categoryDetection';
import { departments } from '../data/initialOfficers';
import { formatDate } from '../utils/dateUtils';

const OfficerPortal = ({ officers, complaints, onBack, onUpdateComplaint, onRequestCategoryChange }) => {
  const [loggedInOfficer, setLoggedInOfficer] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeComplaint, setActiveComplaint] = useState(null);
  const [newRemark, setNewRemark] = useState('');
  const [categoryChangeReason, setCategoryChangeReason] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    const officer = officers.find(
      o => o.username === username && o.password === password
    );

    if (officer) {
      setLoggedInOfficer(officer);
      setLoginError('');
    } else {
      setLoginError('Invalid username or password');
    }
  };

  const handleLogout = () => {
    setLoggedInOfficer(null);
    setUsername('');
    setPassword('');
    setActiveComplaint(null);
  };

  const handleStatusUpdate = (complaint, newStatus) => {
    if (!newRemark.trim()) {
      alert('❌ Remark is mandatory when updating status! • स्टेटस अपडेट करते समय रिमार्क जरूरी है!');
      return;
    }

    const updatedRemarks = [
      ...complaint.remarks,
      {
        by: loggedInOfficer.id,
        byName: loggedInOfficer.name,
        text: newRemark,
        timestamp: new Date().toISOString(),
        statusChange: `${complaint.status} → ${newStatus}`
      }
    ];

    onUpdateComplaint(complaint.id, {
      status: newStatus,
      remarks: updatedRemarks
    });

    setNewRemark('');
    setActiveComplaint(null);
    alert('✅ Status updated successfully! • स्टेटस सफलतापूर्वक अपडेट किया गया!');
  };

  const handleCategoryChangeRequest = (complaint) => {
    if (!categoryChangeReason.trim()) {
      alert('Please provide a reason for category change');
      return;
    }

    onRequestCategoryChange(complaint.id, {
      officerId: loggedInOfficer.id,
      officerName: loggedInOfficer.name,
      reason: categoryChangeReason,
      timestamp: new Date().toISOString()
    });

    setCategoryChangeReason('');
    alert('✅ Category change request sent to admin!');
  };

  // Login Screen
  if (!loggedInOfficer) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 relative overflow-hidden">
        {/* Background Orbs */}
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-500/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-500/10 rounded-full blur-[120px]"></div>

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
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 w-24 h-24 rounded-3xl rotate-6 flex items-center justify-center mx-auto mb-8 shadow-2xl">
                <User size={48} className="text-white -rotate-6" />
              </div>
              <h1 className="text-4xl font-black text-white mb-2 tracking-tight">Officer Portal</h1>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-1">Government Personnel Only</p>
              <div className="w-12 h-1 bg-blue-500 mx-auto mt-4 rounded-full"></div>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-slate-400 font-bold mb-3 text-xs uppercase tracking-[0.2em]">
                  Badge ID • उपयोगकर्ता
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-800/50 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="badge_number"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-3 text-xs uppercase tracking-[0.2em]">
                  Security Pin • पासवर्ड
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-800/50 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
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
                className="w-full bg-blue-600 hover:bg-blue-500 text-white py-5 rounded-2xl text-lg font-black tracking-widest uppercase shadow-[0_20px_40px_rgba(37,99,235,0.3)] transition-all active:scale-95 flex items-center justify-center gap-3"
              >
                Access Records
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard
  const myComplaints = complaints.filter(c => c.assignedOfficer === loggedInOfficer.id);
  const stats = {
    total: myComplaints.length,
    pending: myComplaints.filter(c => c.status === 'pending').length,
    inProgress: myComplaints.filter(c => c.status === 'in-progress').length,
    resolved: myComplaints.filter(c => c.status === 'resolved').length
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans">
      {/* Header - Pro Officer Look */}
      <header className="bg-slate-900 text-white shadow-2xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-900/20">
                <User size={28} />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tight">{loggedInOfficer.name}</h1>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                    {departments.find(d => d.value === loggedInOfficer.department)?.label} Division
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="hidden md:flex items-center gap-2 text-slate-400 hover:text-white font-bold text-xs uppercase tracking-widest px-4 py-2 rounded-xl transition-colors"
              >
                <ArrowLeft size={16} />
                Portal Home
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white px-6 py-3 rounded-xl font-bold text-sm transition-all border border-rose-500/20"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-8 py-10">
        {/* Officer Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Assigned', value: stats.total, color: 'blue', icon: AlertCircle },
            { label: 'Pending', value: stats.pending, color: 'amber', icon: Clock },
            { label: 'In Progress', value: stats.inProgress, color: 'indigo', icon: RotateCcw },
            { label: 'Resolved', value: stats.resolved, color: 'emerald', icon: CheckCircle }
          ].map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm group hover:border-blue-200 transition-colors">
              <div className={`w-10 h-10 rounded-xl bg-${stat.color}-50 flex items-center justify-center text-${stat.color}-600 mb-4`}>
                <stat.icon size={20} />
              </div>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-3xl font-black text-slate-900">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Complaints Section */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Active Case Files</h2>
          <div className="bg-slate-100 px-4 py-1.5 rounded-full">
            <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Total: {myComplaints.length}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {myComplaints.length === 0 ? (
            <div className="bg-white rounded-[3rem] p-20 text-center border border-slate-200 border-dashed">
              <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle size={48} className="text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Clear Records</h3>
              <p className="text-slate-500">No active complaints assigned to your badge.</p>
            </div>
          ) : (
            myComplaints.map(complaint => (
              <div key={complaint.id} className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden hover:shadow-xl hover:border-blue-200 transition-all group">
                <div className="p-8 md:p-10">
                  <div className="flex flex-col md:flex-row gap-8">
                    {/* Visual Evidence Side */}
                    <div className="md:w-72 flex-shrink-0">
                      <div className="aspect-[4/3] rounded-3xl bg-slate-100 overflow-hidden relative border border-slate-100">
                        {complaint.photo && complaint.photo.startsWith('data:image') ? (
                          <img 
                            src={complaint.photo} 
                            alt="Evidence" 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-3">
                            <Camera size={40} />
                            <span className="text-[10px] font-black uppercase tracking-widest">No Visual Data</span>
                          </div>
                        )}
                        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-lg text-[10px] font-bold text-white uppercase tracking-widest">
                          #{complaint.id}
                        </div>
                      </div>
                    </div>

                    {/* Content Side */}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3 mb-4">
                        <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white ${getStatusColor(complaint.status)} shadow-lg shadow-current/20`}>
                          {complaint.status}
                        </span>
                        <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white ${getPriorityColor(complaint.priority)} shadow-lg shadow-current/20`}>
                          {complaint.priority} Priority
                        </span>
                        <div className="flex items-center gap-2 ml-auto text-slate-400">
                          <Clock size={14} />
                          <span className="text-[10px] font-bold uppercase tracking-widest">{formatDate(complaint.timestamp)}</span>
                        </div>
                      </div>

                      <h3 className="text-2xl font-black text-slate-900 mb-4 group-hover:text-blue-600 transition-colors line-clamp-2">
                        {complaint.title}
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                        <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-2xl">
                          <div className="text-xl">{getDepartmentIcon(complaint.category)}</div>
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Citizen</p>
                            <p className="font-bold text-slate-900 text-sm">{complaint.user}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-2xl">
                          <div className="text-xl text-slate-400"><MapPin size={20} /></div>
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</p>
                            <p className="font-bold text-slate-900 text-sm truncate max-w-[150px]">{complaint.location}</p>
                          </div>
                        </div>
                      </div>

                      {/* Remarks Log */}
                      {complaint.remarks.length > 0 && (
                        <div className="mb-8 space-y-3">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Internal Log</p>
                          {complaint.remarks.slice(-2).map((remark, idx) => (
                            <div key={idx} className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 flex gap-3">
                              <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center flex-shrink-0">
                                <span className="text-[10px] font-black text-blue-600">{remark.byName[0]}</span>
                              </div>
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-bold text-slate-900 text-xs">{remark.byName}</span>
                                  <span className="text-[9px] font-medium text-slate-400">{formatDate(remark.timestamp)}</span>
                                </div>
                                <p className="text-slate-600 text-sm leading-relaxed">{remark.text}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Action Interface */}
                      {complaint.status !== 'resolved' && (
                        <div className="pt-6 border-t border-slate-100 space-y-6">
                          <div className="relative">
                            <textarea
                              value={activeComplaint === complaint.id ? newRemark : ''}
                              onChange={(e) => {
                                setNewRemark(e.target.value);
                                setActiveComplaint(complaint.id);
                              }}
                              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
                              rows="2"
                              placeholder="Type required remark to proceed..."
                            />
                            <div className="absolute right-4 bottom-4">
                              <span className={`text-[10px] font-black uppercase tracking-widest ${newRemark.length > 0 ? 'text-blue-500' : 'text-slate-300'}`}>
                                * Mandatory Remark
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-4">
                            {complaint.status === 'pending' && (
                              <button
                                onClick={() => handleStatusUpdate(complaint, 'in-progress')}
                                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-indigo-200 transition-all active:scale-95 flex items-center justify-center gap-3"
                              >
                                <RotateCcw size={18} />
                                Initialize Task
                              </button>
                            )}

                            {complaint.status === 'in-progress' && (
                              <button
                                onClick={() => handleStatusUpdate(complaint, 'resolved')}
                                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-emerald-200 transition-all active:scale-95 flex items-center justify-center gap-3"
                              >
                                <CheckCircle size={18} />
                                Finalize Resolution
                              </button>
                            )}

                            {!complaint.categoryChangeRequest && (
                              <div className="flex-1 flex gap-2">
                                <input
                                  type="text"
                                  value={activeComplaint === complaint.id ? categoryChangeReason : ''}
                                  onChange={(e) => {
                                    setCategoryChangeReason(e.target.value);
                                    setActiveComplaint(complaint.id);
                                  }}
                                  className="flex-[2] bg-slate-50 border border-slate-200 rounded-2xl px-6 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                                  placeholder="Reason for reassignment..."
                                />
                                <button
                                  onClick={() => handleCategoryChangeRequest(complaint)}
                                  className="flex-1 bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all"
                                >
                                  Request
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {complaint.status === 'resolved' && (
                        <div className="mt-6 flex items-center gap-4 bg-emerald-50 px-6 py-4 rounded-2xl border border-emerald-100">
                          <div className="bg-emerald-500 p-2 rounded-full text-white shadow-lg shadow-emerald-200">
                            <CheckCircle size={20} />
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Resolution Confirmed</p>
                            <p className="text-emerald-800 text-sm font-bold">Case file closed and archived.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default OfficerPortal;
