// src/components/teacher/ContentLibrary.tsx
'use client';
import { useState } from 'react';
import { Search, PlayCircle, Edit3, Trash2, Filter, ArrowUpDown } from 'lucide-react';

interface Props {
  videos: any[];
  courses: any[];
  onEdit: (video: any) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (video: any) => void;
}

export default function ContentLibrary({ videos, courses, onEdit, onDelete, onToggleStatus }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCourse, setFilterCourse] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // استخراج نام تمام دوره‌های موجود از لیست ویدیوها (برای دراپ‌دان)
  const uniqueCourses = Array.from(new Set(videos.map(v => v.course)));

  // منطق فیلتر و مرتب‌سازی
  const filteredVideos = videos
    .filter(v => {
      const matchesSearch = v.title.includes(searchQuery) || v.course.includes(searchQuery);
      const matchesStatus = filterStatus === 'all' || v.status === filterStatus;
      const matchesCourse = filterCourse === 'all' || v.course === filterCourse;
      return matchesSearch && matchesStatus && matchesCourse;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return Number(b.id) - Number(a.id); // فرض بر این است که id عددی است (اگر cuid است، باید بر اساس date مرتب شود)
      if (sortBy === 'oldest') return Number(a.id) - Number(b.id);
      if (sortBy === 'mostQuizzes') return (b.quizzes?.length || 0) - (a.quizzes?.length || 0);
      return 0;
    });

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-900 mb-1">مدیریت محتوا</h1>
        <p className="text-sm text-slate-500">جستجو، فیلتر و مدیریت تمام جلسات شما.</p>
      </div>

      {/* نوار فیلتر حرفه‌ای */}
      <div className="glass-panel p-4 rounded-2xl mb-6 flex flex-col lg:flex-row gap-4 items-end lg:items-center justify-between sticky top-24 z-10 backdrop-blur-xl bg-white/80">
        
        <div className="flex flex-col sm:flex-row gap-3 w-full flex-1">
          {/* جستجو */}
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="جستجوی عنوان جلسه یا دوره..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 bg-white/60 text-sm outline-none focus:border-indigo-500" 
            />
          </div>

          {/* فیلتر دوره */}
          <select 
            value={filterCourse} 
            onChange={(e) => setFilterCourse(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white/60 text-sm outline-none focus:border-indigo-500 text-slate-700 w-full sm:w-auto"
          >
            <option value="all">همه دوره‌ها</option>
            {uniqueCourses.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          {/* فیلتر وضعیت */}
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white/60 text-sm outline-none focus:border-indigo-500 text-slate-700 w-full sm:w-auto"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="published">منتشر شده</option>
            <option value="draft">پیش‌نویس</option>
          </select>

          {/* مرتب‌سازی */}
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white/60 text-sm outline-none focus:border-indigo-500 text-slate-700 w-full sm:w-auto"
          >
            <option value="newest">جدیدترین</option>
            <option value="oldest">قدیمی‌ترین</option>
            <option value="mostQuizzes">بیشترین سوال</option>
          </select>
        </div>

        {/* نمایش تعداد نتایج */}
        <div className="text-sm font-bold text-slate-500 whitespace-nowrap">
          {filteredVideos.length} جلسه یافت شد
        </div>
      </div>

      {/* جدول */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-500 text-sm">
            <tr>
              <th className="p-4 font-bold">عنوان جلسه</th>
              <th className="p-4 font-bold">دوره</th>
              <th className="p-4 font-bold">وضعیت انتشار</th>
              <th className="p-4 font-bold">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredVideos.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-slate-400 font-medium">
                  هیچ جلسه‌ای با این مشخصات یافت نشد.
                </td>
              </tr>
            ) : (
              filteredVideos.map((video) => (
                <tr key={video.id} className="hover:bg-white/40 transition-colors group">
                  <td className="p-4 font-bold text-slate-800 flex items-center gap-3">
                    <PlayCircle className="w-5 h-5 text-indigo-500" /> 
                    <div>
                      <span>{video.title}</span>
                      <p className="text-xs text-slate-400 font-normal mt-0.5">
                        {video.duration} • {video.quizzes?.length || 0} سوال
                      </p>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-slate-600 font-medium">{video.course}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${video.status === 'published' ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'}`}>
                      {video.status === 'published' ? 'منتشر شده' : 'پیش‌نویس'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => onToggleStatus(video)}
                        className={`px-3 py-1.5 rounded-lg transition-colors text-xs font-bold ${video.status === 'published' ? 'bg-orange-50 text-orange-600 hover:bg-orange-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
                      >
                        {video.status === 'published' ? 'لغو انتشار' : 'انتشار'}
                      </button>
                      
                      <button 
                        onClick={() => onEdit(video)}
                        className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors" 
                        title="ویرایش"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      
                      <button 
                        onClick={() => onDelete(video.id)}
                        className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors" 
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}