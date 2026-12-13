'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight, PlayCircle, CheckCircle2, Clock, HelpCircle,
  Loader2, BookOpen
} from 'lucide-react';

export default function CourseLessons() {
  const router = useRouter();
  const params = useParams();
  const courseId = params.courseId as string;

  const [courseData, setCourseData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId) return;

    fetch(`/api/student/courses/${courseId}`)
      .then(res => {
        if (!res.ok) throw new Error('خطا در دریافت اطلاعات');
        return res.json();
      })
      .then(data => {
        setCourseData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, [courseId]);

  if (loading) return <div className="p-10 text-center text-slate-500">در حال بارگذاری...</div>;

  if (error || !courseData) {
    return (
      <div className="p-10 text-center text-red-500">
        <p>{error || 'دوره یافت نشد'}</p>
        <button onClick={() => router.push('/courses')} className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-xl">
          بازگشت به دوره‌ها
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl w-full mx-auto p-6 md:p-10 animate-in fade-in slide-in-from-bottom-4">
      {/* هدر */}
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => router.push('/courses')} className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors">
          <ArrowRight className="w-5 h-5 text-slate-700" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-slate-900">{courseData.title}</h1>
          <p className="text-sm text-slate-500 font-medium">استاد: {courseData.instructor}</p>
        </div>
      </div>

      {/* لیست جلسات */}
      <div className="space-y-4">
        {courseData.lessons.length === 0 ? (
          // ✅ پیام زیبا برای دوره بدون جلسه
          <div className="glass-panel p-12 rounded-3xl text-center flex flex-col items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-indigo-50 flex items-center justify-center mb-6">
              <BookOpen className="w-12 h-12 text-indigo-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              هنوز جلسه‌ای برای این دوره تعریف نشده است
            </h3>
            <p className="text-slate-500 text-sm max-w-md mx-auto mb-8">
              معلم این دوره هنوز ویدیویی آپلود نکرده است. به محض اضافه شدن جلسات، می‌توانید از همین صفحه آن‌ها را تماشا کنید.
            </p>
            <Link
              href="/courses"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/30"
            >
              بازگشت به لیست دوره‌ها
            </Link>
          </div>
        ) : (
          // لیست جلسات (اگر وجود داشت)
          courseData.lessons.map((lesson: any, index: number) => (
            <div
              key={lesson.id}
              className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 group hover:bg-white/80 transition-colors"
            >
              <div className="flex items-start md:items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-lg ${lesson.isWatched ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
                  }`}>
                  {lesson.isWatched ? <CheckCircle2 className="w-6 h-6" /> : index + 1}
                </div>
                <div>
                  <h3 className={`font-bold ${lesson.isWatched ? 'text-slate-700' : 'text-slate-900'}`}>
                    {lesson.title}
                  </h3>
                  <div className="flex items-center gap-4 text-xs font-medium text-slate-500 mt-1">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {lesson.duration}</span>
                    {lesson.quizTime > 0 && (
                      <span className="flex items-center gap-1 text-indigo-500">
                        <HelpCircle className="w-3.5 h-3.5" /> کوییز دارد
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <Link
                href={`/player/${courseId}/lesson/${lesson.id}`}
                className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all w-full md:w-auto ${lesson.isWatched
                    ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    : 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-700'
                  }`}
              >
                <PlayCircle className="w-5 h-5" />
                {lesson.isWatched ? 'تماشای مجدد' : 'شروع جلسه'}
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
}