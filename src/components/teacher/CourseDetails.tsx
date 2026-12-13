'use client';
import { ArrowRight, Plus, Video } from 'lucide-react';
import VideoForm from './VideoForm';
import VideoItem from './VideoItem';

interface Props {
  course: any;
  videos: any[];
  isAddingVideo: boolean;
  setIsAddingVideo: (val: boolean) => void;
  onBack: () => void;
  onSaveVideo: (data: any) => void; // این تابع باید به API وصل شود
  onEditVideo: (video: any) => void;
  onDeleteVideo: (id: string) => void;
}

export default function CourseDetails({
  course, videos, isAddingVideo, setIsAddingVideo, onBack, onSaveVideo, onEditVideo, onDeleteVideo
}: Props) {

  const courseVideos = videos.filter(v => v.course === course.title);

  return (
    <div className="animate-in fade-in slide-in-from-left-4">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors"
            title="بازگشت"
          >
            <ArrowRight className="w-5 h-5 text-slate-700" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-slate-900">{course.title}</h1>
            <p className="text-sm text-slate-500 font-medium">مدیریت جلسات این دوره</p>
          </div>
        </div>

        {!isAddingVideo && (
          <button
            onClick={() => setIsAddingVideo(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-indigo-600/30 transition-all"
          >
            <Plus className="w-5 h-5" /> افزودن جلسه
          </button>
        )}
      </div>

      {isAddingVideo && (
        <VideoForm
          courseId={course.id} // <-- این خط اضافه شود
          courseTitle={course.title}
          onCancel={() => setIsAddingVideo(false)}
          onSave={onSaveVideo}
        />
      )}

      <div className="space-y-4">
        {courseVideos.length === 0 && !isAddingVideo ? (
          <div className="glass-panel p-10 rounded-3xl text-center">
            <Video className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">هنوز جلسه‌ای برای این دوره آپلود نشده است.</p>
          </div>
        ) : (
          courseVideos.map((video) => (
            <VideoItem
              key={video.id}
              video={video}
              onEdit={onEditVideo}
              onDelete={onDeleteVideo}
            />
          ))
        )}
      </div>
    </div>
  );
}