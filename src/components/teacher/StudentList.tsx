// src/components/teacher/StudentList.tsx
'use client';
import { useState, useEffect } from 'react';
import { Search, Filter, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function StudentList() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchFamily, setSearchFamily] = useState('');
  const [searchId, setSearchId] = useState('');
  const [selectedClass, setSelectedClass] = useState('همه کلاس‌ها');
  const [selectedCourse, setSelectedCourse] = useState('همه دروس');

  // دریافت داده‌ها از API
  useEffect(() => {
    fetch('/api/teacher/students')
      .then(res => res.json())
      .then(data => {
        setStudents(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // استخراج لیست کلاس‌ها و دروس منحصر به فرد از داده‌ها
  const classes = ['همه کلاس‌ها', ...Array.from(new Set(students.map(s => s.className)))];
  const coursesList = ['همه دروس', ...Array.from(new Set(students.flatMap(s => s.courses)))];

  // فیلتر کردن داده‌ها
  const filteredStudents = students.filter(student => {
    const matchFamily = student.family.includes(searchFamily);
    const matchId = student.nationalId.includes(searchId);
    const matchClass = selectedClass === 'همه کلاس‌ها' || student.className === selectedClass;
    const matchCourse = selectedCourse === 'همه دروس' || student.courses.includes(selectedCourse);

    return matchFamily && matchId && matchClass && matchCourse;
  });

  if (loading) return <div className="p-10 text-center text-slate-500">در حال بارگذاری دانش‌آموزان...</div>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-900 mb-2">لیست دانش‌آموزان</h1>
        <p className="text-slate-500 text-sm">مدیریت و مشاهده وضعیت دانش‌آموزان کلاس‌های شما.</p>
      </div>

      {/* نوار فیلترها */}
      <div className="glass-panel p-5 rounded-3xl mb-6 flex flex-col md:flex-row gap-4">

        {/* فیلتر کلاس */}
        <div className="flex-1">
          <label className="block text-xs font-bold text-slate-500 mb-1.5">کلاس</label>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white/60 text-sm outline-none focus:border-indigo-500 font-medium cursor-pointer"
          >
            {classes.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* فیلتر درس */}
        <div className="flex-1">
          <label className="block text-xs font-bold text-slate-500 mb-1.5">درس</label>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white/60 text-sm outline-none focus:border-indigo-500 font-medium cursor-pointer"
          >
            {coursesList.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* جستجوی نام خانوادگی */}
        <div className="flex-1 relative">
          <label className="block text-xs font-bold text-slate-500 mb-1.5">نام خانوادگی</label>
          <input
            type="text"
            placeholder="جستجو..."
            value={searchFamily}
            onChange={(e) => setSearchFamily(e.target.value)}
            className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 bg-white/60 text-sm outline-none focus:border-indigo-500 text-right"
          />
          <Search className="absolute right-3 bottom-3 w-4 h-4 text-slate-400" />
        </div>

        {/* جستجوی کد ملی */}
        <div className="flex-1 relative">
          <label className="block text-xs font-bold text-slate-500 mb-1.5">کد ملی</label>
          <input
            type="text"
            placeholder="مثلا: 0012..."
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 bg-white/60 text-sm outline-none focus:border-indigo-500 text-right"
            dir="ltr"
          />
          <Filter className="absolute right-3 bottom-3 w-4 h-4 text-slate-400" />
        </div>

      </div>

      {/* جدول دانش‌آموزان */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-500 text-sm">
            <tr>
              <th className="p-4 font-bold">دانش‌آموز</th>
              <th className="p-4 font-bold">کد ملی</th>
              <th className="p-4 font-bold">کلاس</th>
              <th className="p-4 font-bold">دروس ثبت‌نامی</th>
              <th className="p-4 font-bold"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-400 font-medium">
                  دانش‌آموزی با این مشخصات یافت نشد.
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-white/40 transition-colors group">
                  <td className="p-4 font-bold text-slate-800 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-bold">
                      {student.avatar}
                    </div>
                    {student.name} {student.family}
                  </td>
                  <td className="p-4 text-sm text-slate-600 font-medium dir-ltr text-right">{student.nationalId}</td>
                  <td className="p-4 text-sm text-slate-600">{student.className}</td>
                  <td className="p-4 text-sm">
                    <div className="flex flex-wrap gap-1.5">
                      {student.courses.map((course: string) => (
                        <span key={course} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md text-xs font-bold">{course}</span>
                      ))}
                    </div>
                  </td>
                  <td className="p-4 text-left">
                    <Link
                      href={`/teacher/students/${student.nationalId}`} // <-- تغییر از id به nationalId
                      className="inline-flex items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      پروفایل
                      <ChevronRight className="w-4 h-4 rotate-180" />
                    </Link>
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