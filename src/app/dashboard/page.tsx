// src/app/dashboard/page.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calculator, Atom, FlaskConical, PlayCircle, CheckCircle2,
  ChevronLeft, Hand, Loader2,
  HelpCircle
} from 'lucide-react';

export default function StudentDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/student/dashboard')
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

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (!data) return <div className="p-10 text-center text-red-500">خطا در دریافت اطلاعات</div>;

  const { studentName, attendanceRate, courses, suggestedLesson } = data;

  // آیکون‌های پیش‌فرض برای دوره‌ها
  const icons = [Calculator, Atom, FlaskConical];
  const colors = ['from-blue-500 to-indigo-500', 'from-emerald-400 to-teal-500', 'from-orange-400 to-rose-500'];

  return (
    <div className="max-w-7xl w-full mx-auto p-6 md:p-10 relative">
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* بخش بالایی */}
      <div className="mb-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 mb-2 flex items-center gap-3">
            سلام {studentName} جان!
            <Hand className="w-8 h-8 text-gray-400 animate-bounce" style={{ animationIterationCount: 1, animationDuration: '2s' }} />
          </h1>
          <p className="text-slate-500 font-medium">به محیط یادگیری خود خوش آمدی. امروز آماده‌ای؟</p>
        </div>

        {/* ویجت‌های آماری */}
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">

          {/* ویجت حضور و غیاب */}
          <div className="glass-panel p-5 rounded-2xl flex items-center gap-5">
            <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <CheckCircle2 className="w-8 h-8 text-white" />
              <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                <circle cx="32" cy="32" r="30" stroke="rgba(255,255,255,0.2)" strokeWidth="4" fill="none" />
                <circle
                  cx="32" cy="32" r="30" stroke="white" strokeWidth="4" fill="none"
                  strokeDasharray="188.4"
                  strokeDashoffset={188.4 - (188.4 * attendanceRate) / 100}
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm text-slate-500 font-bold mb-1">حضور و غیاب</p>
              <p className="text-xl font-black text-slate-900">حاضر</p>
              <p className="text-xs text-emerald-600 font-medium mt-1">{attendanceRate}٪ حضور در کل ماه</p>
            </div>
          </div>

          {/* ✅ ویجت جدید کوییزها */}
          <div className="glass-panel p-5 rounded-2xl flex items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <HelpCircle className="w-8 h-8 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-bold mb-1">آزمون‌ها</p>
              <p className="text-xl font-black text-slate-900">
                {data.correctQuizzes} <span className="text-sm text-slate-400 font-medium">از {data.totalQuizzesAnswered}</span>
              </p>
              <p className="text-xs text-indigo-600 font-medium mt-1">پاسخ صحیح</p>
            </div>
          </div>

        </div>
      </div>
      {/* بخش پایینی: جلسه بعدی */}
      {suggestedLesson && (
        <div className="bg-gradient-to-r from-slate-900 to-indigo-900 rounded-3xl p-8 text-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden mb-10">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>

          <div className="relative z-10 flex items-center gap-6">
            <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center hidden md:flex">
              <PlayCircle className="w-8 h-8 text-white" />
            </div>
            <div>
              <p className="text-indigo-300 font-bold text-sm mb-2">جلسه پیشنهادی امروز</p>
              <h3 className="text-2xl font-black mb-2">{suggestedLesson.courseTitle} - {suggestedLesson.title}</h3>
              <p className="text-slate-300">{suggestedLesson.instructor} • ویدیو + کوییز</p>
            </div>
          </div>

          <Link
            href={`/player/${suggestedLesson.courseId}/lesson/${suggestedLesson.lessonId}`}
            className="relative z-10 bg-white text-slate-900 px-8 py-4 rounded-2xl font-bold whitespace-nowrap hover:bg-indigo-50 transition-colors shadow-xl flex items-center gap-2"
          >
            شروع یادگیری
            <ChevronLeft className="w-5 h-5" />
          </Link>
        </div>
      )}
      {/* لیست دوره‌ها */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">دوره‌های من</h2>

        {courses.length === 0 ? (
          <div className="glass-panel p-8 rounded-3xl text-center text-slate-500">
            شما در هیچ دوره‌ای ثبت‌نام نکرده‌اید.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course: any, index: number) => {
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
                      className={`w-full py-3 rounded-xl font-bold text-center flex items-center justify-center gap-2 transition-all duration-300 ${course.progress === 100
                          ? 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                          : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white shadow-sm hover:shadow-indigo-500/30'
                        }`}
                    >
                      {course.progress === 100 ? 'مرور دوره' : 'ادامه یادگیری'}
                      {course.progress !== 100 && (
                        <ChevronLeft className="w-5 h-5" />
                      )}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>


    </div>
  );
}