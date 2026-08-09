import React from 'react';
import { UserButton } from "@clerk/clerk-react";
import { LayoutDashboard, Target, Lightbulb, Smile, BarChart2, User, Settings, Zap } from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={18} />, active: true },
    { name: 'Progress', icon: <Target size={18} /> },
    { name: 'Insights', icon: <Lightbulb size={18} /> },
    { name: 'Mood', icon: <Smile size={18} /> },
    { name: 'Stats', icon: <BarChart2 size={18} /> },
    { name: 'Profile', icon: <User size={18} /> },
    { name: 'Settings', icon: <Settings size={18} /> },
  ];

  return (
    <aside className="w-[280px] bg-sidebar h-[calc(100vh-32px)] rounded-[40px] m-4 flex flex-col items-center py-10 shadow-neu-dark text-[#c0c0c0] shrink-0">

      {/* Top Logo / Auth Button Placeholder */}
      <div className="mb-12">
        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-[0_0_15px_rgba(255,255,255,0.2)]">
          <UserButton />
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 w-full px-6 flex flex-col gap-3">
        {navItems.map((item, idx) => (
          <button
            key={idx}
            className={`flex items-center gap-4 w-full px-6 py-4 rounded-3xl transition-all duration-300 font-medium ${item.active
                ? 'bg-[#333333] text-white shadow-neu-dark'
                : 'hover:bg-[#252525] hover:text-white'
              }`}
          >
            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${item.active ? 'bg-accent text-white shadow-neu-glow' : 'text-[#8a8a8a] bg-transparent'}`}>
              {item.icon}
            </div>
            <span className="text-[15px]">{item.name}</span>
          </button>
        ))}
      </nav>

      {/* Bottom CTA Card */}
      <div className="w-[85%] bg-[#333333] rounded-[30px] p-6 shadow-neu-dark mt-auto relative overflow-hidden">
        <h3 className="text-white font-semibold text-lg leading-tight mb-2 relative z-10">
          SAARTHI
        </h3>
        <p className="text-[#999999] text-xs leading-relaxed mb-6 relative z-10 pr-2">

        </p>
        <button className="bg-white text-black font-semibold text-sm px-5 py-2.5 rounded-full relative z-10 hover:bg-gray-100 transition-colors">
          Get Started
        </button>

        {/* Big Orange Lightning bolt icon positioned bottom right inside the card */}
        <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-accent rounded-full opacity-20 blur-xl z-0"></div>
        <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-accent rounded-full flex items-center justify-center text-white shadow-neu-glow z-10">
          <Zap size={28} fill="currentColor" className="mr-1 mb-1" />
        </div>
      </div>

    </aside>
  );
};

export default Sidebar;
