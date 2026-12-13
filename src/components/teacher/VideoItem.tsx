// src/components/teacher/VideoItem.tsx
'use client';
import { PlayCircle, Clock, Edit3, Trash2, HelpCircle } from 'lucide-react';

interface Props {
  video: any;
  onEdit: (video: any) => void;
  onDelete: (id: string) => void;
}

export default function VideoItem({ video, onEdit, onDelete }: Props) {
  // محاسبه تعداد کل سوالات (اگر quizzes آرایه باشد)
  const totalQuizzes = Array.isArray(video.quizzes) ? video.quizzes.length : (video.quizzes || 0);

  return (
    <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 group hover:bg-white/80 transition-colors">
      <div className="flex items-start md:items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
          <PlayCircle className="w-6 h-6 text-indigo-600" />
        </div>
        <div>
          <h3 className="font-bold text-slate-800">{video.title}</h3>
          <div className="flex items-center gap-3 text-xs font-medium text-slate-500 mt-1">
            <span>{video.date}</span>
            
            {/* نمایش مدت زمان ویدیو (اگر وجود داشت) */}
            {video.duration && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> {video.duration} دقیقه 
              </span>
            )}
            
            {/* نمایش تعداد سوالات */}
            <span className="flex items-center gap-1 text-indigo-500 font-bold bg-indigo-50 px-2 py-0.5 rounded-md">
              <HelpCircle className="w-3 h-3" /> {totalQuizzes} سوال
            </span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <button 
          onClick={() => onEdit(video)}
          className="p-2.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 transition-colors" 
          title="ویرایش جلسه"
        >
          <Edit3 className="w-4 h-4" />
        </button>
        <button 
          onClick={() => onDelete(video.id)}
          className="p-2.5 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 transition-colors" 
          title="حذف جلسه"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}