// src/components/teacher/AttendanceTab.tsx
'use client';
import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, ChevronRight, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface Props {
  courses: any[];
  videos: any[];
}

export default function AttendanceTab({ courses, videos }: Props) {
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedLesson, setSelectedLesson] = useState('');
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // تنظیم درس پیش‌فرض
  useEffect(() => {
    if (courses.length > 0 && !selectedCourse) {
      setSelectedCourse(courses[0].id);
    }
  }, [courses]);

  // تنظیم جلسه پیش‌فرض وقتی درس تغییر می‌کند
  useEffect(() => {
    if (selectedCourse) {
      const courseVideos = videos.filter(v => v.course === courses.find(c => c.id === selectedCourse)?.title);
      if (courseVideos.length > 0) {
        setSelectedLesson(courseVideos[0].id);
      } else {
        setSelectedLesson(''); // اگر جلسه‌ای نیست، خالی بگذار
      }
    }
  }, [selectedCourse, courses, videos]);

  // دریافت داده‌ها از API
  useEffect(() => {
    if (!selectedCourse) return;

    // اگر جلسه‌ای وجود ندارد، درخواست نده
    if (!selectedLesson) {
      setStudents([]);
      setError('برای این درس هیچ جلسه‌ای وجود ندارد. ابتدا از بخش دوره‌ها یک جلسه اضافه کنید.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    fetch(`/api/teacher/attendance?courseId=${selectedCourse}&lessonId=${selectedLesson}`)
      .then(async res => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'خطا در دریافت اطلاعات');
        }
        return data;
      })
      .then(data => {
        setStudents(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setStudents([]);
        setLoading(false);
      });
  }, [selectedCourse, selectedLesson]);

  const courseVideos = videos.filter(v => v.course === courses.find(c => c.id === selectedCourse)?.title);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 mb-2">گزارش حضور و غیاب</h1>
          <p className="text-slate-500 text-sm">جهت مشاهده، ابتدا درس و جلسه را انتخاب کنید.</p>
        </div>
        
        {/* فیلترها */}
        <div className="flex gap-3 w-full md:w-auto">
          <select 
            value={selectedCourse} 
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white font-bold text-slate-700 outline-none focus:border-indigo-500 text-sm w-full md:w-auto"
          >
            {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>

          <select 
            value={selectedLesson} 
            onChange={(e) => setSelectedLesson(e.target.value)}
            disabled={courseVideos.length === 0}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white font-bold text-slate-700 outline-none focus:border-indigo-500 text-sm w-full md:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {courseVideos.length === 0 ? (
              <option value="">جلسه‌ای وجود ندارد</option>
            ) : (
              courseVideos.map(v => <option key={v.id} value={v.id}>{v.title}</option>)
            )}
          </select>
        </div>
      </div>
      
      {/* نمایش خطا یا جدول */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-slate-500">در حال بارگذاری...</div>
        ) : error ? (
          <div className="p-10 text-center text-orange-600 flex flex-col items-center gap-3">
            <AlertCircle className="w-12 h-12" />
            <p className="font-bold">{error}</p>
          </div>
        ) : students.length === 0 ? (
          <div className="p-10 text-center text-slate-500">دانش‌آموزی برای این کلاس یافت نشد.</div>
        ) : (
          <table className="w-full text-right">
            <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-500 text-sm">
              <tr>
                <th className="p-4 font-bold">نام دانش‌آموز</th>
                <th className="p-4 font-bold">کد ملی</th>
                <th className="p-4 font-bold">وضعیت</th>
                <th className="p-4 font-bold">میزان تماشا</th>
                <th className="p-4 font-bold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-white/40 transition-colors group">
                  <td className="p-4 font-bold text-slate-800 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm">
                      {student.avatar}
                    </div>
                    {student.name}
                  </td>
                  <td className="p-4 text-sm text-slate-500 dir-ltr text-right">{student.nationalId}</td>
                  <td className="p-4">
                    {student.isPresent ? (
                      <span className="flex items-center gap-1.5 text-emerald-600 text-sm font-bold bg-emerald-50 px-3 py-1 rounded-full w-fit">
                        <CheckCircle2 className="w-4 h-4" /> حاضر
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-red-600 text-sm font-bold bg-red-50 px-3 py-1 rounded-full w-fit">
                        <XCircle className="w-4 h-4" /> غایب
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-sm font-bold text-slate-700">
                    {student.watchTime}٪
                  </td>
                  <td className="p-4 text-left">
                    <Link 
                      href={`/teacher/students/${student.nationalId}`}
                      className="inline-flex items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      پروفایل
                      <ChevronRight className="w-4 h-4 rotate-180" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}