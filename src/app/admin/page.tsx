// src/app/admin/page.tsx
'use client';
import { useState } from 'react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminUsers from '@/components/admin/AdminUsers';
import AdminCourses from '@/components/admin/AdminCourses';
import AdminReports from '@/components/admin/AdminReports';
import AdminClasses from '@/components/admin/AdminClasses';
import { ShieldAlert } from 'lucide-react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="max-w-[1600px] w-full mx-auto p-6 md:p-10 relative flex flex-col md:flex-row gap-8 min-h-screen">
      
      {/* افکت نور خاص مدیر */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-slate-900/5 rounded-full blur-[100px] pointer-events-none"></div>

      <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1">
        {activeTab === 'overview' && (
          <div className="animate-in fade-in slide-in-from-bottom-4">
             <h1 className="text-3xl font-black text-slate-900 mb-2 flex items-center gap-3">
               <ShieldAlert className="w-8 h-8 text-indigo-600" />
               خوش آمدید، مدیر سیستم
             </h1>
             <p className="text-slate-500 mb-8 font-medium">شما به تمام بخش‌های پلتفرم دسترسی کامل دارید.</p>
             
             {/* میتونید AdminReports رو اینجا هم بذارید تا در پیشخوان دیده بشه */}
             <AdminReports /> 
          </div>
        )}

        {activeTab === 'users' && <AdminUsers />}
        {activeTab === 'classes' && <AdminClasses />}
        {activeTab === 'courses' && <AdminCourses />}
        {activeTab === 'reports' && <AdminReports />}
      </main>

    </div>
  );
}