'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calculator, Atom, FlaskConical, ChevronLeft, Loader2 } from 'lucide-react';

export default function CoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/student/courses')
      .then(res => res.json())
      .then(data => {
        setCourses(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-10 text-center text-slate-500">در حال بارگذاری...</div>;

  const icons = [Calculator, Atom, FlaskConical];
  const colors = ['from-blue-500 to-indigo-500', 'from-emerald-400 to-teal-500', 'from-orange-400 to-rose-500'];

  return (
    <div className="max-w-7xl w-full mx-auto p-6 md:p-10 animate-in fade-in">
      <h1 className="text-3xl font-black text-slate-900 mb-8">همه دوره‌های من</h1>
      
      {courses.length === 0 ? (
        <div className="glass-panel p-10 rounded-3xl text-center text-slate-500">
          شما در هیچ دوره‌ای ثبت‌نام نکرده‌اید.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course, index) => {
            const Icon = icons[index % icons.length];
            const color = colors[index % colors.length];
            
            return (
              <div key={course.id} className="glass-panel p-6 rounded-3xl group hover:-translate-y-1 transition-all duration-300 flex flex-col">
                <div className="flex items-start justify-between mb-6">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg text-white`}>
                    <Icon className="w-7 h-7" strokeWidth={1.5} />
                  </div>
                  <div className="bg-slate-100/80 px-3 py-1 rounded-full text-xs font-bold text-slate-600">
                    {course.completedLessons} از {course.totalLessons} جلسه
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-1">{course.title}</h3>
                <p className="text-sm text-slate-500 mb-6">{course.instructor}</p>

                <div className="mt-auto">
                  <div className="flex justify-between text-sm font-bold mb-2">
                    <span className="text-slate-700">پیشرفت</span>
                    <span className={course.progress === 100 ? 'text-emerald-600' : 'text-indigo-600'}>
                      {course.progress}٪
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 mb-6 overflow-hidden">
                    <div 
                      className={`h-2.5 rounded-full bg-gradient-to-r ${color} transition-all duration-1000 ease-out`}
                      style={{ width: `${course.progress}%` }}
                    ></div>
                  </div>

                  <Link 
                    href={`/courses/${course.id}`}
                    className={`w-full py-3 rounded-xl font-bold text-center flex items-center justify-center gap-2 transition-all duration-300 ${
                      course.progress === 100 
                        ? 'bg-slate-100 text-slate-500 hover:bg-slate-200' 
                        : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white shadow-sm hover:shadow-indigo-500/30'
                    }`}
                  >
                    {course.progress === 100 ? 'مرور دوره' : 'ادامه یادگیری'}
                    <ChevronLeft className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}