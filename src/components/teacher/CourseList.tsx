'use client';
import { ArrowLeft} from 'lucide-react';

interface Props {
  courses: any[];
  videos: any[];
  onSelectCourse: (course: any) => void;
}

export default function CourseList({ courses, videos, onSelectCourse }: Props) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-2xl font-black text-slate-900 mb-6">دوره‌های من</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {courses.map((course) => (
          <div 
            key={course.id} 
            onClick={() => onSelectCourse(course)}
            className="glass-panel p-6 rounded-3xl relative overflow-hidden cursor-pointer group hover:-translate-y-1 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/10"
          >
            <div className={`absolute top-0 right-0 w-2 h-full bg-gradient-to-b ${course.color}`}></div>
            <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">{course.title}</h3>
            <p className="text-sm text-slate-500 mb-6">{course.grade}</p>
            
            <div className="flex items-center justify-between text-sm font-bold text-slate-700 bg-slate-50 p-4 rounded-xl">
              <div className="flex items-center gap-4">
                <span>{course.students} دانش‌آموز</span>
                <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                <span>{videos.filter(v => v.course === course.title).length} جلسه</span>
              </div>
              <ArrowLeft className="w-5 h-5 text-indigo-500 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}