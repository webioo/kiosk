import React, { useState } from 'react';
import { ArrowLeft, Search, MapPin, Clock, User, Users, FileText, CheckCircle, RotateCcw } from 'lucide-react';
import { getDepartmentIcon, getPriorityColor, getStatusColor } from '../utils/categoryDetection';
import { formatDate } from '../utils/dateUtils';

const CitizenPortal = ({ complaints, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Filter complaints
  const filteredComplaints = complaints.filter(complaint => {
    const matchesSearch =
      complaint.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      complaint.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      complaint.user.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'all' || complaint.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Statistics
  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'pending').length,
    inProgress: complaints.filter(c => c.status === 'in-progress').length,
    resolved: complaints.filter(c => c.status === 'resolved').length
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans">
      {/* Header - Citizen Theme */}
      <header className="bg-gradient-to-r from-orange-500 to-rose-600 text-white shadow-2xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="bg-white/20 backdrop-blur-md p-3 rounded-2xl shadow-lg border border-white/30">
                <Users size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-black tracking-tight uppercase">Citizen Portal</h1>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-orange-200 animate-pulse"></div>
                  <p className="text-[10px] font-bold text-orange-100 uppercase tracking-[0.2em]">
                    नागरिक पोर्टल • Transparency & Tracking
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={onBack}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl font-bold text-sm transition-all border border-white/20 backdrop-blur-md"
            >
              <ArrowLeft size={18} />
              <span>Back to Portal</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-8 py-10">
        {/* Statistics & Search Combined */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Quick Stats */}
          <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Logs', value: stats.total, color: 'blue', icon: FileText },
              { label: 'Pending', value: stats.pending, color: 'amber', icon: Clock },
              { label: 'Ongoing', value: stats.inProgress, color: 'indigo', icon: RotateCcw },
              { label: 'Resolved', value: stats.resolved, color: 'emerald', icon: CheckCircle }
            ].map((stat, i) => (
              <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm transition-transform hover:scale-105">
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-3xl font-black text-slate-900">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Search Card */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col justify-center">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
              <input
                type="text"
                placeholder="Search case records..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all font-bold text-sm"
              />
            </div>
            <div className="mt-4 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {['all', 'pending', 'in-progress', 'resolved'].map(status => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                    filterStatus === status 
                    ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' 
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Complaints Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredComplaints.length === 0 ? (
            <div className="md:col-span-2 bg-white rounded-[3rem] p-20 text-center border border-slate-200 border-dashed">
              <Search size={64} className="text-slate-200 mx-auto mb-6" />
              <h3 className="text-xl font-bold text-slate-900 mb-2">No Records Found</h3>
              <p className="text-slate-500">No complaints match your current search or filter criteria.</p>
            </div>
          ) : (
            filteredComplaints.map(complaint => (
              <div key={complaint.id} className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden hover:shadow-xl hover:border-orange-200 transition-all group flex flex-col">
                <div className="p-8 flex-1">
                  <div className="flex items-center justify-between mb-6">
                    <div className="bg-slate-50 w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm border border-slate-100">
                      {getDepartmentIcon(complaint.category)}
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Log ID</span>
                      <span className="font-bold text-slate-900 text-sm">#{complaint.id}</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-black text-slate-900 mb-4 group-hover:text-orange-600 transition-colors line-clamp-2 leading-tight">
                    {complaint.title}
                  </h3>

                  <div className="flex flex-wrap gap-2 mb-6">
                    <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white ${getStatusColor(complaint.status)}`}>
                      {complaint.status}
                    </span>
                    <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white ${getPriorityColor(complaint.priority)}`}>
                      {complaint.priority} Priority
                    </span>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 text-slate-500">
                      <div className="bg-slate-50 p-2 rounded-lg"><User size={14} /></div>
                      <span className="text-xs font-bold">{complaint.user}</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-500">
                      <div className="bg-slate-50 p-2 rounded-lg"><MapPin size={14} /></div>
                      <span className="text-xs font-bold truncate">{complaint.location}</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-500">
                      <div className="bg-slate-50 p-2 rounded-lg"><Clock size={14} /></div>
                      <span className="text-xs font-bold">{formatDate(complaint.timestamp)}</span>
                    </div>
                  </div>

                  {complaint.photo && complaint.photo.startsWith('data:image') && (
                    <div className="rounded-3xl overflow-hidden border border-slate-100 aspect-video mb-6">
                      <img 
                        src={complaint.photo} 
                        alt="Evidence" 
                        className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all duration-700"
                      />
                    </div>
                  )}

                  {/* Progress Timeline */}
                  {complaint.remarks.length > 0 && (
                    <div className="pt-6 border-t border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Tracking History</p>
                      <div className="space-y-4">
                        {complaint.remarks.map((remark, idx) => (
                          <div key={idx} className="flex gap-4 relative">
                            {idx !== complaint.remarks.length - 1 && (
                              <div className="absolute left-2.5 top-5 w-0.5 h-full bg-slate-100"></div>
                            )}
                            <div className={`w-5 h-5 rounded-full flex-shrink-0 z-10 ${remark.statusChange ? 'bg-orange-500 ring-4 ring-orange-50' : 'bg-slate-200'}`}></div>
                            <div className="flex-1 pb-4">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-[10px] font-black text-slate-900 uppercase">{remark.byName}</span>
                                <span className="text-[9px] font-bold text-slate-400">{formatDate(remark.timestamp)}</span>
                              </div>
                              <p className="text-slate-500 text-xs leading-relaxed">{remark.text}</p>
                              {remark.statusChange && (
                                <div className="mt-2 inline-block bg-orange-50 text-orange-600 text-[10px] font-bold px-2 py-0.5 rounded-md border border-orange-100">
                                  {remark.statusChange}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default CitizenPortal;
