// src/components/admin/AdminReports.tsx
'use client';
import { useState, useEffect } from 'react';
import { Download, TrendingUp, Users, Video, Activity } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line 
} from 'recharts';
import * as XLSX from 'xlsx'; // ایمپورت کتابخانه

export default function AdminReports() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then(res => res.json())
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // ✅ تابع خروجی اکسل
  const handleExport = () => {
    if (!data) return;

    // ۱. ساخت شیت آمار کلی
    const statsSheet = XLSX.utils.json_to_sheet([
      { 'شاخص': 'کل کاربران', 'مقدار': data.stats.totalUsers },
      { 'شاخص': 'کل دانش‌آموزان', 'مقدار': data.stats.totalStudents },
      { 'شاخص': 'ویدیوهای آپلود شده', 'مقدار': data.stats.totalLessons },
      { 'شاخص': 'میانگین پیشرفت', 'مقدار': `${data.stats.avgProgress}%` },
    ]);

    // ۲. ساخت شیت فعالیت هفتگی
    const weeklySheet = XLSX.utils.json_to_sheet(data.weeklyActivityData);

    // ۳. ساخت شیت رشد کاربران
    const growthSheet = XLSX.utils.json_to_sheet(data.platformGrowthData);

    // ۴. ساخت فایل اکسل با چند شیت
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, statsSheet, 'آمار کلی');
    XLSX.utils.book_append_sheet(workbook, weeklySheet, 'فعالیت هفتگی');
    XLSX.utils.book_append_sheet(workbook, growthSheet, 'رشد کاربران');

    // ۵. دانلود فایل
    XLSX.writeFile(workbook, 'گزارش_سیستم.xlsx');
  };

  if (loading) return <div className="p-10 text-center text-slate-500">در حال بارگذاری...</div>;
  if (!data || !data.stats) return <div className="p-10 text-center text-red-500">خطا در دریافت اطلاعات</div>;

  const { stats, weeklyActivityData, platformGrowthData } = data;

  return (
    <div className="animate-in fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-black text-slate-900 mb-2">گزارش‌های جامع سیستم</h1>
          <p className="text-slate-500 text-sm">آمار کلی فعالیت‌های آموزشی و میزان استفاده از پلتفرم.</p>
        </div>
        
        {/* ✅ دکمه متصل شده */}
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-emerald-600/30"
        >
          <Download className="w-5 h-5" />
          خروجی اکسل کل سیستم
        </button>
      </div>

      
      {/* کارت‌های آمار کلی */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="glass-panel p-5 rounded-2xl">
          <Users className="w-6 h-6 text-indigo-500 mb-3" />
          <p className="text-sm font-bold text-slate-500">کل کاربران</p>
          <p className="text-2xl font-black text-slate-900">{stats.totalUsers.toLocaleString('fa-IR')}</p>
        </div>
        <div className="glass-panel p-5 rounded-2xl">
          <Video className="w-6 h-6 text-emerald-500 mb-3" />
          <p className="text-sm font-bold text-slate-500">ویدیوهای آپلود شده</p>
          <p className="text-2xl font-black text-slate-900">{stats.totalLessons.toLocaleString('fa-IR')}</p>
        </div>
        <div className="glass-panel p-5 rounded-2xl">
          <TrendingUp className="w-6 h-6 text-blue-500 mb-3" />
          <p className="text-sm font-bold text-slate-500">میانگین پیشرفت</p>
          <p className="text-2xl font-black text-slate-900">{stats.avgProgress}٪</p>
        </div>
        <div className="glass-panel p-5 rounded-2xl">
          <Activity className="w-6 h-6 text-orange-500 mb-3" />
          <p className="text-sm font-bold text-slate-500">فعالیت امروز</p>
          <p className="text-2xl font-black text-slate-900">{/* این را می‌توانید بعداً اضافه کنید */} ۰</p>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* نمودار فعالیت هفتگی (داده‌های واقعی) */}
        <div className="glass-panel p-6 rounded-3xl lg:col-span-2 h-[400px] flex flex-col">
          <h3 className="font-bold text-slate-800 mb-6">نمودار فعالیت هفتگی پلتفرم</h3>
          <div className="flex-1 w-full min-h-0 dir-ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="students" name="حضور دانش‌آموزان" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={30} />
                <Bar dataKey="videos" name="ویدیوها" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4 text-sm font-bold text-slate-600">
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-indigo-500"></span> فعالیت دانش‌آموزان</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500"></span> تماشای ویدیو</div>
          </div>
        </div>

        {/* نمودار رشد کاربران (داده‌های واقعی) */}
        <div className="glass-panel p-6 rounded-3xl h-[400px] flex flex-col">
          <h3 className="font-bold text-slate-800 mb-6">رشد کاربران پلتفرم</h3>
          <div className="flex-1 w-full min-h-0 dir-ltr">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={platformGrowthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="users" name="کاربران" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
      
    </div>
  );
}