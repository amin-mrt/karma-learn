// src/components/admin/AdminSidebar.tsx
'use client';
import { LayoutDashboard, Users, BookOpen, PieChart, Settings, School } from 'lucide-react';

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function AdminSidebar({ activeTab, setActiveTab }: Props) {
  const tabs = [
    { id: 'overview', label: 'داشبورد', icon: LayoutDashboard },
    { id: 'users', label: 'مدیریت کاربران', icon: Users },
    { id: 'classes', label: 'مدیریت کلاس‌ها', icon: School },
    { id: 'courses', label: 'مدیریت دروس', icon: BookOpen },

  ];

  return (
    <aside className="w-full md:w-64 flex-shrink-0">
      <div className="glass-panel p-4 rounded-3xl sticky top-28">
        <h2 className="text-xl font-black text-slate-900 mb-6 px-4">مدیریت سیستم</h2>
        <nav className="flex flex-col gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 w-full px-4 py-3 rounded-2xl font-bold transition-all duration-300 ${
                activeTab === tab.id 
                  ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/30' // رنگ تیره تر برای مدیر
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
}