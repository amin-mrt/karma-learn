// src/app/player/[courseId]/lesson/[lessonId]/page.tsx
'use client';

import { useState, useRef, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight, Play, Pause, Volume2, VolumeX, Maximize, Minimize,
  CheckCircle2, X, HelpCircle, FileText, Download, ListVideo,
  Loader2, Paperclip
} from 'lucide-react';

export default function VideoPlayer() {
  const params = useParams();
  const router = useRouter();

  const courseId = params.courseId as string;
  const lessonId = params.lessonId as string;

  const videoRef = useRef<HTMLVideoElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);

  const [lessonData, setLessonData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // استیت‌های پلیر
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState('0:00');
  const [duration, setDuration] = useState('0:00');
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // استیت‌های کوییز و حضور
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [attendanceRegistered, setAttendanceRegistered] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<any>(null);
  const [isAlreadyWatched, setIsAlreadyWatched] = useState(false);

  // استیت‌های پنل کناری
  const [activeSidebarTab, setActiveSidebarTab] = useState('info');
  const [note, setNote] = useState('');

  // دریافت اطلاعات جلسه
  useEffect(() => {
    if (!lessonId) return;

    fetch(`/api/student/lesson/${lessonId}`)
      .then(res => {
        if (!res.ok) throw new Error('جلسه یافت نشد');
        return res.json();
      })
      .then(data => {
        setLessonData(data);
        if (data.isPresent) {
          setIsAlreadyWatched(true);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, [lessonId]);

  // بارگذاری یادداشت از localStorage
  useEffect(() => {
    if (lessonId) {
      const savedNote = localStorage.getItem(`note_${lessonId}`);
      if (savedNote) setNote(savedNote);
    }
  }, [lessonId]);

  // ذخیره خودکار یادداشت در localStorage
  const handleNoteChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setNote(value);
    if (lessonId) {
      localStorage.setItem(`note_${lessonId}`, value);
    }
  };

  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return '0:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current || !lessonData) return;
    const video = videoRef.current;

    setCurrentTime(formatTime(video.currentTime));
    setProgress((video.currentTime / video.duration) * 100 || 0);

    if (lessonData.quizzes && lessonData.quizzes.length > 0 && !showQuiz && !quizAnswered) {
      const nextQuiz = lessonData.quizzes.find((q: any) =>
        Math.floor(video.currentTime) === q.time
      );

      if (nextQuiz) {
        video.pause();
        setIsPlaying(false);
        setCurrentQuiz(nextQuiz);
        setShowQuiz(true);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(formatTime(videoRef.current.duration));
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setVolume(val);
    if (videoRef.current) videoRef.current.volume = val;
    setIsMuted(val === 0);
  };

  const toggleMute = () => {
    if (videoRef.current) {
      const newMuted = !isMuted;
      setIsMuted(newMuted);
      videoRef.current.muted = newMuted;
      if (!newMuted && volume === 0) {
        setVolume(0.5);
        videoRef.current.volume = 0.5;
      }
    }
  };

  const changeSpeed = () => {
    const speeds = [1, 1.25, 1.5, 2, 0.5];
    const nextSpeed = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
    setPlaybackRate(nextSpeed);
    if (videoRef.current) videoRef.current.playbackRate = nextSpeed;
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      playerContainerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    videoRef.current.currentTime = pos * videoRef.current.duration;
  };


  const handleQuizAnswer = async (answerIdx: number) => {
  if (!currentQuiz) return;

  try {
    // ارسال پاسخ به API
    await fetch('/api/student/quiz/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quizId: currentQuiz.id,
        answerIdx: Number(answerIdx), // <-- حتماً Number باشد
      }),
    });

    // بستن کوییز و ادامه ویدیو
    setQuizAnswered(true);
    setShowQuiz(false);
    if (videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  } catch (err) {
    console.error('خطا در ثبت پاسخ:', err);
    // حتی اگر خطا رخ داد، کوییز را ببند
    setQuizAnswered(true);
    setShowQuiz(false);
    if (videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  }
};

  const handleVideoEnded = async () => {
    setIsPlaying(false);
    setAttendanceRegistered(true);

    try {
      await fetch('/api/student/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId: lessonData.id,
          watchTime: 100,
        }),
      });
    } catch (err) {
      console.error('خطا در ثبت حضور:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (error || !lessonData) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center min-h-[60vh]">
        <HelpCircle className="w-16 h-16 text-slate-300 mb-4" />
        <h1 className="text-2xl font-black text-slate-800 mb-2">جلسه یافت نشد!</h1>
        <p className="text-slate-500 mb-6">{error || 'اطلاعات این ویدیو در سیستم موجود نیست.'}</p>
        <Link href="/dashboard" className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold">
          بازگشت به داشبورد
        </Link>
      </div>
    );
  }


  return (
    <div className="max-w-[1600px] w-full mx-auto p-4 md:p-6 lg:p-8 flex flex-col min-h-screen">

      {/* هدر بالای صفحه */}
      <div className="flex items-center gap-4 mb-6" dir="rtl">
        <button
          onClick={() => router.push('/dashboard')}
          className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors"
        >
          <ArrowRight className="w-5 h-5 text-slate-700" />
        </button>
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900">{lessonData.title}</h1>
          <p className="text-sm text-slate-500 font-medium">{lessonData.courseTitle}</p>
        </div>
      </div>

      {/* لایه‌بندی اصلی */}
      <div className="flex flex-col lg:flex-row gap-6 flex-1">

        {/* ستون سمت راست (پلیر) */}
        <div className="flex-1 flex flex-col gap-6">

          <div
            ref={playerContainerRef}
            dir="ltr"
            className="relative glass-panel rounded-3xl overflow-hidden group aspect-video bg-black shadow-2xl"
          >
            <video
              ref={videoRef}
              src={lessonData.videoUrl}
              className="w-full h-full object-contain cursor-pointer"
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onEnded={handleVideoEnded}
              onClick={togglePlay}
            />

            {!isPlaying && !showQuiz && !attendanceRegistered && (
              <button
                onClick={togglePlay}
                className="absolute inset-0 m-auto w-20 h-20 bg-indigo-600/90 text-white rounded-full flex items-center justify-center backdrop-blur-sm hover:scale-110 hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-600/50 z-20"
              >
                <Play className="w-10 h-10 ml-1" fill="currentColor" />
              </button>
            )}

            {showQuiz && currentQuiz && (
              <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in zoom-in duration-300">
                <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl relative" dir="rtl">
                  <div className="absolute top-4 right-4 bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-xs font-bold">توقف خودکار</div>
                  <h3 className="text-xl font-black text-slate-900 mb-6 mt-4">برای ادامه ویدیو، به سوال زیر پاسخ دهید:</h3>
                  <p className="text-lg font-bold text-slate-700 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">{currentQuiz.question}</p>
                  <div className="space-y-3">
                    {currentQuiz.options.map((opt: string, idx: number) => (
                      <button key={idx} onClick={handleQuizAnswer} className="w-full text-right px-6 py-4 rounded-xl border-2 border-slate-100 hover:border-indigo-400 hover:bg-indigo-50 text-slate-700 font-medium transition-all">
                        {idx + 1}. {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {attendanceRegistered && (
              <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-md flex flex-col items-center justify-center z-50 animate-in fade-in" dir="rtl">
                <CheckCircle2 className="w-24 h-24 text-emerald-500 mb-6" />
                <h2 className="text-3xl font-black text-white mb-2">حضور شما ثبت شد!</h2>
                <p className="text-slate-300 mb-8">شما این جلسه را با موفقیت به پایان رساندید.</p>
                <button onClick={() => router.push('/dashboard')} className="bg-white text-slate-900 px-8 py-3 rounded-xl font-bold hover:bg-slate-100 transition-colors">
                  بازگشت به داشبورد
                </button>
              </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col gap-2 z-30 transition-opacity duration-300 opacity-0 group-hover:opacity-100">
              <div className="w-full bg-white/30 rounded-full h-1.5 cursor-pointer relative" onClick={() => handleQuizAnswer(idx)}>
                <div className="bg-indigo-500 h-1.5 rounded-full relative" style={{ width: `${progress}%` }}></div>
              </div>

              <div className="flex items-center justify-between text-white mt-1">
                <div className="flex items-center gap-4">
                  <button onClick={togglePlay} className="hover:text-indigo-400 transition-colors">
                    {isPlaying ? <Pause className="w-6 h-6" fill="currentColor" /> : <Play className="w-6 h-6" fill="currentColor" />}
                  </button>

                  <div className="flex items-center gap-2 group/volume">
                    <button onClick={toggleMute} className="hover:text-indigo-400 transition-colors">
                      {isMuted || volume === 0 ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                    </button>
                    <input
                      type="range" min="0" max="1" step="0.05" value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      className="w-0 opacity-0 group-hover/volume:w-24 group-hover/volume:opacity-100 transition-all duration-300 accent-indigo-500 cursor-pointer h-1 rounded-full"
                    />
                  </div>

                  <span className="text-sm font-medium">
                    {currentTime} / {duration}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <button onClick={changeSpeed} className="text-sm font-bold hover:text-indigo-400 transition-colors bg-white/10 px-2 py-1 rounded">
                    {playbackRate}x
                  </button>
                  <button onClick={toggleFullscreen} className="hover:text-indigo-400 transition-colors">
                    {isFullscreen ? <Minimize className="w-6 h-6" /> : <Maximize className="w-6 h-6" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4" dir="rtl">
            <div>
              <h3 className="font-bold text-slate-800 mb-1">درباره این جلسه</h3>
              <p className="text-slate-600 text-sm leading-relaxed max-w-3xl">
                در این جلسه به بررسی مباحث مربوط به {lessonData.title} می‌پردازیم. لطفا توجه داشته باشید که در زمان‌های مشخص، سیستم برای اطمینان از تمرکز شما سوال می‌پرسد.
              </p>
            </div>
            <div className={`flex-shrink-0 px-6 py-3 rounded-xl font-bold flex items-center gap-2 ${(isAlreadyWatched || attendanceRegistered)
              ? 'bg-emerald-50 text-emerald-600'
              : 'bg-slate-100 text-slate-500'
              }`}>
              {(isAlreadyWatched || attendanceRegistered) ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <X className="w-5 h-5" />
              )}
              {(isAlreadyWatched || attendanceRegistered)
                ? 'حضور ثبت شده است'
                : 'برای ثبت حضور، ویدیو را کامل ببینید'}
            </div>
          </div>
        </div>

        {/* ستون سمت چپ (پنل کناری) */}
        <div className="w-full lg:w-[380px] flex-shrink-0 flex flex-col glass-panel rounded-3xl overflow-hidden h-[600px] lg:h-auto" dir="rtl">

          <div className="flex border-b border-slate-100 bg-white/50">
            <button onClick={() => setActiveSidebarTab('info')} className={`flex-1 py-4 flex flex-col items-center gap-1 font-bold text-xs transition-colors ${activeSidebarTab === 'info' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}>
              <ListVideo className="w-5 h-5" /> اطلاعات
            </button>
            <button onClick={() => setActiveSidebarTab('resources')} className={`flex-1 py-4 flex flex-col items-center gap-1 font-bold text-xs transition-colors ${activeSidebarTab === 'resources' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}>
              <Paperclip className="w-5 h-5" /> منابع
            </button>
            <button onClick={() => setActiveSidebarTab('notes')} className={`flex-1 py-4 flex flex-col items-center gap-1 font-bold text-xs transition-colors ${activeSidebarTab === 'notes' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}>
              <FileText className="w-5 h-5" /> یادداشت‌ها
            </button>
          </div>

          <div className="flex-1 p-5 overflow-y-auto">
            {activeSidebarTab === 'info' && (
              <div className="space-y-4 animate-in fade-in">
                <h3 className="font-bold text-slate-800 mb-4">اطلاعات دوره</h3>
                <div className="bg-slate-50 p-4 rounded-xl"><p className="text-sm text-slate-500 mb-1">استاد</p><p className="font-bold text-slate-800">{lessonData.teacherName}</p></div>
                <div className="bg-slate-50 p-4 rounded-xl"><p className="text-sm text-slate-500 mb-1">زمان ویدیو</p><p className="font-bold text-slate-800">{duration}</p></div>
                <div className="bg-slate-50 p-4 rounded-xl"><p className="text-sm text-slate-500 mb-1">تعداد کوییز</p><p className="font-bold text-slate-800">{lessonData.quizzes?.length || 0} سوال</p></div>
              </div>
            )}

            {activeSidebarTab === 'resources' && (
              <div className="space-y-3 animate-in fade-in">
                <h3 className="font-bold text-slate-800 mb-4">منابع و فایل‌های ضمیمه</h3>
                {(!lessonData.resources || lessonData.resources.length === 0) ? (
                  <p className="text-sm text-slate-400 text-center py-4 bg-slate-50 rounded-xl">هیچ منبعی برای این جلسه اضافه نشده است.</p>
                ) : (
                  lessonData.resources.map((res: any, idx: number) => (
                    <a key={idx} href={res.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl hover:border-indigo-200 transition-colors group">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                          <FileText className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">{res.title}</span>
                      </div>
                      <Download className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" />
                    </a>
                  ))
                )}
              </div>
            )}

            {activeSidebarTab === 'notes' && (
              <div className="flex flex-col h-full animate-in fade-in">
                <h3 className="font-bold text-slate-800 mb-2">یادداشت شخصی</h3>
                <p className="text-xs text-slate-500 mb-4">یادداشت‌های شما به صورت خودکار در مرورگر ذخیره می‌شوند.در صورت حذف یا بروزرسانی مرورگر داده ها پاک خواهند شد</p>
                <textarea
                  value={note}
                  onChange={handleNoteChange}
                  placeholder="نکات مهم این جلسه را اینجا بنویسید..."
                  className="flex-1 w-full p-4 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-sm resize-none bg-slate-50 focus:bg-white transition-colors"
                />
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
