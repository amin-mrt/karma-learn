// src/app/teacher/students/[id]/page.tsx
'use client';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowRight, CheckCircle2, XCircle, ChevronDown, ChevronUp,
  Calendar, Download
} from 'lucide-react';

export default function StudentProfile() {
  const router = useRouter();
  const pathname = usePathname(); // <-- استفاده از usePathname

  // استخراج کد ملی از مسیر
  const nationalId = pathname.split('/').pop() || '';

  const [studentData, setStudentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null);

  useEffect(() => {
    if (!nationalId || nationalId === 'students') {
      setError('شناسه دانش‌آموز یافت نشد');
      setLoading(false);
      return;
    }
    fetch(`/api/teacher/students/${nationalId}`)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        if (data && data.stats) {
          setStudentData(data);
        } else {
          setError('داده‌های نامعتبر از سرور');
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, [nationalId]);

  const toggleCourse = (courseId: string) => {
    setExpandedCourse(expandedCourse === courseId ? null : courseId);
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  if (loading) return <div className="p-10 text-center text-slate-500">در حال بارگذاری پروفایل...</div>;

  if (error) {
    return (
      <div className="p-10 text-center text-red-500">
        <p>خطا: {error}</p>
        <button onClick={() => router.push('/teacher')} className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-xl">
          بازگشت
        </button>
      </div>
    );
  }

  if (!studentData) {
    return <div className="p-10 text-center text-red-500">دانش‌آموز یافت نشد.</div>;
  }


  return (
    <div className="max-w-5xl w-full mx-auto p-6 md:p-10 animate-in fade-in slide-in-from-bottom-4">

      {/* استایل‌های مخفی کردن هدر و منوها در زمان پرینت */}
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          header, footer, nav { display: none !important; }
          body { background-color: white !important; }
          .print-hide { display: none !important; }
          .print-only { display: block !important; }
        }
      `}} />

      {/* ==================== بخش نمایش در مرورگر (در پرینت مخفی می‌شود) ==================== */}
      <div className="print-hide">
        {/* هدر */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/teacher?tab=students')}
              className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              <ArrowRight className="w-5 h-5 text-slate-700" />
            </button>
            <h1 className="text-2xl font-black text-slate-900">پروفایل دانش‌آموز</h1>
          </div>

          <button
            onClick={handleDownloadPDF}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/30"
          >
            <Download className="w-5 h-5" />
            دانلود گزارش PDF
          </button>
        </div>

        {/* کارت اطلاعات کلی */}
        <div className="glass-panel p-8 rounded-3xl mb-8 flex flex-col md:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-700 flex items-center justify-center text-4xl font-black shadow-inner">
            {studentData.avatar}
          </div>
          <div className="text-center md:text-right flex-1">
            <h2 className="text-2xl font-bold text-slate-900 mb-1">{studentData.name}</h2>
            <p className="text-slate-500 font-medium dir-ltr">ID: {studentData.nationalId}</p>
            <p className="text-sm text-slate-400 mt-1">کلاس: {studentData.className}</p>
          </div>
          <div className="flex gap-4">
            <div className="text-center px-6 py-3 bg-white rounded-2xl shadow-sm border border-slate-100">
              <p className="text-sm text-slate-500 mb-1">میانگین حضور</p>
              <p className="text-xl font-black text-emerald-600">{studentData.stats.avgAttendance}٪</p>
            </div>
            <div className="text-center px-6 py-3 bg-white rounded-2xl shadow-sm border border-slate-100">
              <p className="text-sm text-slate-500 mb-1">آزمون‌های پاس شده</p>
              <p className="text-xl font-black text-indigo-600">{studentData.stats.passedQuizzes}</p>
            </div>
          </div>
        </div>

        {/* لیست دروس */}
        <h3 className="text-lg font-bold text-slate-800 mb-4">وضعیت حضور در دوره‌ها</h3>
        <div className="space-y-4">
          {studentData.courses.length === 0 ? (
            <div className="glass-panel p-8 rounded-2xl text-center text-slate-500">
              هیچ سابقه حضوری برای این دانش‌آموز ثبت نشده است.
            </div>
          ) : (
            studentData.courses.map((course: any) => {
              const isExpanded = expandedCourse === course.id;
              const presentCount = course.lessons.filter((l: any) => l.status === 'present').length;
              const absentCount = course.lessons.filter((l: any) => l.status === 'absent').length;

              return (
                <div key={course.id} className="glass-panel rounded-2xl overflow-hidden transition-all duration-300">
                  <div
                    onClick={() => toggleCourse(course.id)}
                    className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 cursor-pointer hover:bg-white/50 transition-colors"
                  >
                    <div className="flex-1">
                      <h4 className="font-bold text-lg text-slate-800 mb-1">{course.title}</h4>
                      <p className="text-sm text-slate-500 font-medium">
                        {course.watchedLessons} از {course.totalLessons} جلسه دیده شده
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-xl text-sm font-bold">
                        <span className="text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> {presentCount} حاضر</span>
                        <span className="w-px h-4 bg-slate-300"></span>
                        <span className="text-red-600 flex items-center gap-1"><XCircle className="w-4 h-4" /> {absentCount} غایب</span>
                      </div>
                      {isExpanded ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-white/40 p-5 animate-in slide-in-from-top-2 duration-300">
                      <div className="space-y-2">
                        {course.lessons.map((lesson: any) => (
                          <div key={lesson.id} className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-100">
                            <div className="flex items-center gap-3">
                              {lesson.status === 'present' ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                              ) : (
                                <XCircle className="w-5 h-5 text-red-500" />
                              )}
                              <span className="font-medium text-sm text-slate-700">{lesson.title}</span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
                              <Calendar className="w-3.5 h-3.5" />
                              {lesson.date}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ==================== بخش مخصوص چاپ PDF (در مرورگر مخفی است) ==================== */}
      <div className="hidden print-only print:block text-black" style={{ direction: 'rtl' }}>

        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>گزارش وضعیت دانش‌آموز</h1>
          <p style={{ color: '#666', fontSize: '14px', marginTop: '5px' }}>تاریخ گزارش: {new Date().toLocaleDateString('fa-IR')}</p>
        </div>

        {/* جدول اطلاعات کلی */}
        <table style={{ width: '100%', marginBottom: '30px', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ padding: '8px', border: '1px solid #ddd', width: '20%', fontWeight: 'bold', backgroundColor: '#f9f9f9' }}>نام و نام خانوادگی</td>
              <td style={{ padding: '8px', border: '1px solid #ddd' }}>{studentData.name}</td>
              <td style={{ padding: '8px', border: '1px solid #ddd', width: '20%', fontWeight: 'bold', backgroundColor: '#f9f9f9' }}>کد ملی</td>
              <td style={{ padding: '8px', border: '1px solid #ddd' }}>{studentData.nationalId}</td>
            </tr>
            <tr>
              <td style={{ padding: '8px', border: '1px solid #ddd', fontWeight: 'bold', backgroundColor: '#f9f9f9' }}>کلاس</td>
              <td style={{ padding: '8px', border: '1px solid #ddd' }}>{studentData.className}</td>
              <td style={{ padding: '8px', border: '1px solid #ddd', fontWeight: 'bold', backgroundColor: '#f9f9f9' }}>میانگین حضور</td>
              <td style={{ padding: '8px', border: '1px solid #ddd' }}>{studentData.stats.avgAttendance}٪</td>
            </tr>
          </tbody>
        </table>

        {/* لیست دروس به صورت جدول تمیز */}
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>وضعیت دروس</h2>

        {studentData.courses.length === 0 ? (
          <p>هیچ سابقه حضوری ثبت نشده است.</p>
        ) : (
          studentData.courses.map((course: any) => {
            const presentCount = course.lessons.filter((l: any) => l.status === 'present').length;
            const absentCount = course.lessons.filter((l: any) => l.status === 'absent').length;

            return (
              <div key={course.id} style={{ marginBottom: '25px', pageBreakInside: 'avoid' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '10px', borderBottom: '1px solid #eee', paddingBottom: '5px' }}>
                  {course.title} (حاضر: {presentCount} | غایب: {absentCount})
                </h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f9f9f9' }}>
                      <th style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'right' }}>عنوان جلسه</th>
                      <th style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'right', width: '15%' }}>وضعیت</th>
                      <th style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'right', width: '20%' }}>تاریخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {course.lessons.map((lesson: any) => (
                      <tr key={lesson.id}>
                        <td style={{ padding: '6px', border: '1px solid #ddd' }}>{lesson.title}</td>
                        <td style={{ padding: '6px', border: '1px solid #ddd', color: lesson.status === 'present' ? '#10b981' : '#ef4444', fontWeight: 'bold' }}>
                          {lesson.status === 'present' ? 'حاضر' : 'غایب'}
                        </td>
                        <td style={{ padding: '6px', border: '1px solid #ddd', color: '#666' }}>{lesson.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
} 