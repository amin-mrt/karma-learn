// src/app/teacher/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Users, Video, PlayCircle, Search } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import TeacherSidebar from '@/components/teacher/TeacherSidebar';
import CourseList from '@/components/teacher/CourseList';
import CourseDetails from '@/components/teacher/CourseDetails';
import VideoEditModal from '@/components/teacher/VideoEditModal';
import AttendanceTab from '@/components/teacher/AttendanceTab';
import StudentList from '@/components/teacher/StudentList';
import ContentLibrary from '@/components/teacher/ContentLibrary';
import QuizResults from '@/components/teacher/QuizResults';


export default function TeacherDashboard() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') || 'overview';

  const [activeTab, setActiveTab] = useState(initialTab);

  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [isAddingVideo, setIsAddingVideo] = useState(false);
  const [editingVideo, setEditingVideo] = useState<any>(null);

  // استیت‌های داینامیک
  const [courses, setCourses] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [studentsCount, setStudentsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // دریافت داده‌ها از API هنگام لود
  useEffect(() => {
    // درون useEffect
    fetch('/api/teacher/dashboard')
      .then(res => res.json())
      .then(data => {
        setCourses(data.courses || []);
        setVideos(data.videos || []);
        setStudentsCount(data.totalStudents || 0); // <-- این خط اضافه شود
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleSaveNewVideo = async (data: any) => {
    if (!selectedCourse) return;

    try {
      const res = await fetch('/api/teacher/lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: data.title,
          videoUrl: data.url,
          courseId: selectedCourse.id,
          quizTime: data.quizTime || 0,
          duration: data.duration,
          quizzes: data.quizzes,
          resources: data.resources,
          status: data.status, // <-- ارسال وضعیت
        }),
      });

      if (res.ok) {
        const updatedData = await fetch('/api/teacher/dashboard').then(r => r.json());
        setVideos(updatedData.videos);
        setIsAddingVideo(false);
        alert('جلسه با موفقیت ثبت شد.');
      } else {
        alert('خطا در ثبت جلسه');
      }
    } catch (err) {
      alert('خطا در ارتباط با سرور');
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (!confirm('آیا از حذف این جلسه مطمئن هستید؟')) return;
    try {
      const res = await fetch(`/api/teacher/lessons?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        // رفرش لیست ویدیوها از API
        const updatedData = await fetch('/api/teacher/dashboard').then(r => r.json());
        setVideos(updatedData.videos);
      } else {
        alert('خطا در حذف جلسه');
      }
    } catch (err) {
      alert('خطا در ارتباط با سرور');
    }
  };

  const handleSaveEditVideo = async (updatedVideo: any) => {
    try {
      const res = await fetch('/api/teacher/lessons', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: updatedVideo.id,
          title: updatedVideo.title,
          duration: updatedVideo.duration,
          quizTime: updatedVideo.quizTime,
          quizzes: updatedVideo.quizzes,
          resources: updatedVideo.resources, // <-- ارسال منابع
          status: updatedVideo.status,
        }),
      });

      if (res.ok) {
        const updatedData = await fetch('/api/teacher/dashboard').then(r => r.json());
        setVideos(updatedData.videos);
        setEditingVideo(null);
        alert('تغییرات با موفقیت ذخیره شد.');
      } else {
        alert('خطا در ویرایش جلسه');
      }
    } catch (err) {
      alert('خطا در ارتباط با سرور');
    }
  };

  const handleToggleStatus = async (video: any) => {
    const newStatus = video.status === 'published' ? 'draft' : 'published';
    try {
      const res = await fetch('/api/teacher/lessons', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...video, status: newStatus }),
      });
      if (res.ok) {
        setVideos(videos.map(v => v.id === video.id ? { ...v, status: newStatus } : v));
      } else {
        alert('خطا در تغییر وضعیت');
      }
    } catch (err) {
      alert('خطا در ارتباط با سرور');
    }
  };

  if (loading) {
    return <div className="p-10 text-center text-slate-500">در حال بارگذاری پنل معلم...</div>;
  }

  return (
    <div className="max-w-7xl w-full mx-auto p-6 md:p-10 relative flex flex-col md:flex-row gap-8">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>

      <TeacherSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setSelectedCourse={setSelectedCourse}
        setIsAddingVideo={setIsAddingVideo}
      />

      <main className="flex-1">
        {/* تب پیشخوان */}
        {activeTab === 'overview' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h1 className="text-3xl font-black text-slate-900 mb-8">سلام استاد، خوش آمدید 👋</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="glass-panel p-6 rounded-3xl"><h3 className="font-bold text-slate-500 mb-4">کل دانش‌آموزان</h3><p className="text-4xl font-black">{studentsCount || '؟'}</p></div>
              <div className="glass-panel p-6 rounded-3xl"><h3 className="font-bold text-slate-500 mb-4">ویدیوهای شما</h3><p className="text-4xl font-black">{videos.length}</p></div>
              <div className="glass-panel p-6 rounded-3xl"><h3 className="font-bold text-slate-500 mb-4">میانگین حضور</h3><p className="text-4xl font-black">--</p></div>
            </div>
          </div>
        )}

        {/* تب دوره‌ها */}
        {activeTab === 'courses' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {!selectedCourse ? (
              <CourseList courses={courses} videos={videos} onSelectCourse={setSelectedCourse} />
            ) : (
              <CourseDetails
                course={selectedCourse}
                videos={videos.filter(v => v.course === selectedCourse.title)}
                isAddingVideo={isAddingVideo}
                setIsAddingVideo={setIsAddingVideo}
                onBack={() => { setSelectedCourse(null); setIsAddingVideo(false); }}
                onSaveVideo={handleSaveNewVideo}
                onEditVideo={setEditingVideo}
                onDeleteVideo={handleDeleteVideo}
              />
            )}
          </div>
        )}

        {/* تب همه جلسات */}
        {activeTab === 'videos' && (
          <ContentLibrary
            videos={videos}
            courses={courses}
            onEdit={setEditingVideo} // <-- ویرایش در همان صفحه (مودال)
            onDelete={handleDeleteVideo} // <-- حذف
            onToggleStatus={handleToggleStatus}
          />
        )}

        {activeTab === 'students' && <StudentList />}
        {activeTab === 'attendance' && <AttendanceTab courses={courses} videos={videos} />}
        {activeTab === 'quiz-results' && <QuizResults />}
      </main>

      {editingVideo && (
        <VideoEditModal
          video={editingVideo}
          onClose={() => setEditingVideo(null)}
          onSave={handleSaveEditVideo}
        />
      )}
    </div>
  );
}