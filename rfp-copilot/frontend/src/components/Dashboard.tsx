import React, { useState } from 'react';
import { Zap, Dumbbell, Utensils, Droplet, RefreshCw, Smile, Mic, MessageSquare } from 'lucide-react';

const CircularProgress = ({ value, max, color, size = 120, strokeWidth = 12, children }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (value / max) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#EAECEF"
          strokeWidth={strokeWidth}
          fill="none"
          className="shadow-neu-inset"
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
};

export default function Dashboard() {
  const [activeToggle, setActiveToggle] = useState('Weekly');

  const actionIcons = [
    { name: 'Workout', icon: <Dumbbell size={20} /> },
    { name: 'Meal', icon: <Utensils size={20} /> },
    { name: 'Water', icon: <Droplet size={20} /> },
    { name: 'Sync', icon: <RefreshCw size={20} /> },
    { name: 'Mood', icon: <Smile size={20} /> },
  ];

  return (
    <div className="flex-1 h-full p-10 overflow-y-auto">
      
      {/* Header */}
      <h1 className="text-[54px] font-semibold leading-tight text-[#1a1a1a] mb-10 w-1/2">
        Let's start<br />strong!
      </h1>

      <div className="flex gap-10">
        {/* Left Column - Progress & Actions */}
        <div className="flex flex-col gap-8 flex-1">
          
          {/* Progress Card */}
          <div className="bg-[#EAECEF] rounded-[32px] p-8 shadow-neu">
            <div className="flex justify-between items-start mb-10">
              <h2 className="text-2xl font-semibold text-[#1a1a1a] max-w-[200px] leading-snug">
                You're 45% to your<br />daily goal
              </h2>
              <button className="w-12 h-12 rounded-full bg-accent text-white flex items-center justify-center shadow-neu-glow hover:scale-105 transition-transform">
                <Zap fill="currentColor" size={24} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              {/* Custom Neumorphic Progress Bar Track */}
              <div className="w-[65%] h-6 bg-[#EAECEF] rounded-full shadow-neu-inset relative overflow-hidden p-1 flex items-center">
                {/* Progress Bar Fill */}
                <div className="h-4 bg-white rounded-full w-[45%] shadow-[2px_2px_4px_rgba(0,0,0,0.05)]"></div>
              </div>
              <div className="font-semibold text-sm">
                <span className="text-[#1a1a1a]">2,340</span><span className="text-gray-400">/8000</span>
              </div>
            </div>
          </div>

          {/* Action Icons Grid */}
          <div className="flex justify-between items-center px-4">
            {actionIcons.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center gap-4">
                <button className="w-16 h-16 rounded-full bg-[#EAECEF] shadow-neu flex items-center justify-center text-[#1a1a1a] hover:shadow-neu-inset transition-shadow">
                  {item.icon}
                </button>
                <span className="text-xs text-gray-500 font-medium">{item.name}</span>
              </div>
            ))}
          </div>

        </div>

        {/* Right Column - AI Chatbot */}
        <div className="w-[450px] bg-[#EAECEF] rounded-[40px] shadow-neu p-8 flex flex-col relative overflow-hidden">
           {/* Top Glow */}
           <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-accent opacity-15 blur-[60px] rounded-full pointer-events-none"></div>
           
           <div className="flex justify-center mb-8 relative z-10">
              <div className="bg-accent text-white text-sm font-medium px-4 py-1.5 rounded-full shadow-neu-glow flex items-center gap-2">
                <MessageSquare size={14} fill="currentColor" /> AI Chatbot
              </div>
           </div>

           <div className="flex-1 flex flex-col gap-6 relative z-10">
             {/* User Bubble */}
             <div className="self-end max-w-[85%]">
               <div className="text-sm text-right text-gray-400 mb-2">2 hours ago</div>
               <div className="bg-[#EAECEF] shadow-neu-inset rounded-2xl rounded-tr-sm p-5 text-[15px] font-medium text-[#1a1a1a]">
                 How many calories did I burn yesterday?
               </div>
             </div>

             {/* Bot Bubble */}
             <div className="self-start max-w-[85%] mt-4">
               <div className="bg-white shadow-neu rounded-3xl rounded-tl-sm p-6 text-[15px] font-medium text-[#1a1a1a]">
                 You burned 420 kcal across 3 activities
               </div>
               
               {/* Activity Pills */}
               <div className="flex gap-4 mt-4">
                 <div className="bg-white shadow-neu rounded-full px-5 py-3 flex items-center gap-4">
                   <div>
                     <div className="text-xs text-gray-500 font-medium mb-0.5">Running</div>
                     <div className="font-semibold text-sm">120kcal</div>
                   </div>
                   <div className="w-8 h-8 rounded-full border-2 border-accent/20 border-t-accent rotate-45 rounded-full"></div>
                 </div>
                 
                 <div className="bg-white shadow-neu rounded-full px-5 py-3 flex items-center gap-4">
                   <div>
                     <div className="text-xs text-gray-500 font-medium mb-0.5">Push up</div>
                     <div className="font-semibold text-sm">200kcal</div>
                   </div>
                   <div className="w-8 h-8 rounded-full border-2 border-accent/20 border-r-accent -rotate-12 rounded-full"></div>
                 </div>
               </div>
             </div>
           </div>

           {/* Input Field */}
           <div className="mt-8 relative z-10">
             <input 
               type="text" 
               placeholder="Type something.." 
               className="w-full bg-white shadow-neu rounded-full py-4 pl-6 pr-14 text-sm font-medium outline-none placeholder-gray-400"
             />
             <button className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-300 transition-colors">
               <Mic size={14} />
             </button>
           </div>
        </div>
      </div>

      {/* Summary Section */}
      <div className="mt-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-semibold text-[#1a1a1a]">Summary</h2>
          
          {/* Toggles */}
          <div className="bg-[#EAECEF] shadow-neu-inset rounded-full p-1.5 flex gap-1">
            {['Daily', 'Weekly', 'Monthly'].map(period => (
              <button 
                key={period}
                onClick={() => setActiveToggle(period)}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                  activeToggle === period 
                    ? 'bg-white shadow-sm text-[#1a1a1a]' 
                    : 'text-gray-500 hover:text-[#1a1a1a]'
                }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-8 h-48">
          
          {/* Activity Rings Card */}
          <div className="bg-[#EAECEF] rounded-[32px] p-6 shadow-neu flex items-center justify-between w-[400px]">
            {/* Concentric SVG Rings */}
            <div className="relative">
              {/* Outer Ring - Exercise */}
              <CircularProgress value={240} max={600} color="#f27357" size={140} strokeWidth={14}>
                {/* Inner Ring - Stand */}
                <CircularProgress value={160} max={600} color="#1a1a1a" size={96} strokeWidth={14} />
              </CircularProgress>
            </div>
            
            <div className="flex flex-col gap-6 ml-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full bg-accent"></div>
                  <span className="text-sm font-medium text-gray-500">Exercise</span>
                </div>
                <div className="font-semibold text-lg"><span className="text-[#1a1a1a]">240</span><span className="text-sm text-gray-500">/600min</span></div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full bg-[#1a1a1a]"></div>
                  <span className="text-sm font-medium text-gray-500">Stand</span>
                </div>
                <div className="font-semibold text-lg"><span className="text-[#1a1a1a]">160</span><span className="text-sm text-gray-500">/600min</span></div>
              </div>
            </div>
          </div>

          {/* Bar Chart Card (Steps) */}
          <div className="bg-[#EAECEF] rounded-[32px] p-6 shadow-neu flex-1 flex flex-col justify-between">
            <div>
              <div className="text-sm font-medium text-gray-500 mb-1">Steps</div>
              <div className="text-2xl font-bold text-[#1a1a1a]">2.340</div>
            </div>
            
            {/* Simple Bar Chart */}
            <div className="flex items-end gap-2 h-24 mt-4 px-4 w-full justify-between">
              {[40, 60, 50, 80, 100, 30, 45, 90, 70, 50].map((height, i) => (
                <div key={i} className="w-2 rounded-t-full bg-gray-300 relative" style={{ height: `${height}%` }}>
                  {i === 4 && <div className="absolute inset-0 bg-[#1a1a1a] rounded-full"></div>}
                </div>
              ))}
            </div>
          </div>

          {/* Line Chart Card (Distance) */}
          <div className="bg-[#333333] rounded-[32px] p-6 shadow-neu-dark w-[280px] flex flex-col justify-between overflow-hidden relative">
            <div className="relative z-10 flex flex-col h-full justify-between pt-2">
              <svg viewBox="0 0 100 50" className="w-full h-16 stroke-accent" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M 5,40 L 20,35 L 30,45 L 45,20 L 55,25 L 70,5 L 80,15 L 95,10" />
                <circle cx="70" cy="5" r="2" fill="white" />
              </svg>
              <div>
                <div className="text-sm font-medium text-[#999999] mb-1">Distance</div>
                <div className="text-2xl font-bold text-white">3.4km</div>
              </div>
            </div>
          </div>

        </div>
      </div>
      
    </div>
  );
}
