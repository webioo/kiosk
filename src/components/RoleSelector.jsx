import React from 'react';
import { User, Shield, Users, Mic, LayoutDashboard, Rocket } from 'lucide-react';

const RoleSelector = ({ onSelectRole }) => {
  const roles = [
    {
      id: 'kiosk',
      title: 'Rural Kiosk',
      titleHindi: 'ग्रामीण किओस्क',
      description: 'Voice-only complaint submission',
      descriptionHindi: 'आवाज से शिकायत दर्ज करें',
      icon: Mic,
      color: 'from-emerald-400 to-cyan-500',
      hoverColor: 'hover:from-emerald-500 hover:to-cyan-600',
      shadowColor: 'shadow-emerald-200'
    },
    {
      id: 'citizen',
      title: 'Citizen Portal',
      titleHindi: 'नागरिक पोर्टल',
      description: 'Track complaint status',
      descriptionHindi: 'शिकायत की स्थिति देखें',
      icon: Users,
      color: 'from-orange-400 to-rose-500',
      hoverColor: 'hover:from-orange-500 hover:to-rose-600',
      shadowColor: 'shadow-orange-200'
    },
    {
      id: 'officer',
      title: 'Officer Portal',
      titleHindi: 'अधिकारी पोर्टल',
      description: 'Manage assigned complaints',
      descriptionHindi: 'शिकायतों का प्रबंधन करें',
      icon: User,
      color: 'from-blue-400 to-indigo-500',
      hoverColor: 'hover:from-blue-500 hover:to-indigo-600',
      shadowColor: 'shadow-blue-200'
    },
    {
      id: 'admin',
      title: 'Super Admin',
      titleHindi: 'सुपर एडमिन',
      description: 'System management & oversight',
      descriptionHindi: 'सिस्टम प्रबंधन',
      icon: Shield,
      color: 'from-violet-400 to-purple-600',
      hoverColor: 'hover:from-violet-500 hover:to-purple-700',
      shadowColor: 'shadow-purple-200'
    }
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-6 font-sans">
      {/* Background Orbs for Premium Look */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-[120px] opacity-50"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-100 rounded-full blur-[120px] opacity-50"></div>
      </div>

      <div className="max-w-7xl w-full relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-sm font-bold tracking-wide uppercase">
            Official Platform • आधिकारिक मंच
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 tracking-tight">
            Unified Civic <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Voice</span>
          </h1>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-700 mb-8 font-hindi">
            एकीकृत नागरिक आवाज मंच
          </h2>
          <div className="flex flex-col items-center gap-2 max-w-2xl mx-auto">
            <p className="text-xl text-slate-600 leading-relaxed">
              Bridging the gap between citizens and administration through 
              <span className="font-bold text-slate-800"> AI-powered voice technology</span>.
            </p>
            <p className="text-lg text-slate-500 font-hindi">
              एआई-आधारित आवाज तकनीक के माध्यम से नागरिकों और प्रशासन के बीच की दूरी को कम करना।
            </p>
          </div>
        </div>

        {/* Role Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <button
                key={role.id}
                onClick={() => onSelectRole(role.id)}
                className={`
                  relative group bg-white rounded-3xl p-8 
                  shadow-[0_20px_50px_rgba(0,0,0,0.05)]
                  hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)]
                  transform transition-all duration-500
                  hover:-translate-y-2 border border-slate-100
                  overflow-hidden
                `}
              >
                {/* Decorative background element */}
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${role.color} opacity-[0.03] rounded-bl-full group-hover:opacity-[0.08] transition-opacity`}></div>
                
                <div className="relative flex flex-col items-start text-left h-full">
                  <div className={`
                    bg-gradient-to-br ${role.color} 
                    p-4 rounded-2xl text-white mb-8
                    shadow-lg ${role.shadowColor}
                    group-hover:scale-110 transition-transform duration-500
                  `}>
                    <Icon size={32} />
                  </div>

                  <div className="flex-grow">
                    <h3 className="text-2xl font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">
                      {role.title}
                    </h3>
                    <p className="text-xl font-bold text-slate-500 mb-4 font-hindi">
                      {role.titleHindi}
                    </p>
                    <p className="text-slate-600 text-sm leading-relaxed mb-2">
                      {role.description}
                    </p>
                    <p className="text-slate-400 text-xs font-hindi">
                      {role.descriptionHindi}
                    </p>
                  </div>

                  <div className="mt-8 flex items-center gap-2 text-slate-900 font-bold text-sm">
                    Get Started 
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-20 pt-10 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            System Online & Secure
          </div>
          <div className="text-center md:text-right">
            <p className="text-slate-500 text-sm font-medium">
              Powered by RuralAI Edge Technology
            </p>
            <p className="text-slate-400 text-xs mt-1">
              © 2025 RuralAI Kiosk Platform. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelector;
