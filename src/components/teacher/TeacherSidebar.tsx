'use client';
import { LayoutDashboard, BookOpen, Video, Users, Users2, ClipboardList } from 'lucide-react';

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setSelectedCourse: (course: any) => void;
  setIsAddingVideo: (val: boolean) => void;
}

export default function TeacherSidebar({ activeTab, setActiveTab, setSelectedCourse, setIsAddingVideo }: Props) {
  const tabs = [
    { id: 'overview', label: 'پیشخوان', icon: LayoutDashboard },
    { id: 'courses', label: 'دوره‌های من', icon: BookOpen },
    { id: 'videos', label: 'همه جلسات', icon: Video },
    { id: 'students', label: 'لیست دانش‌آموزان', icon: Users2 },
    { id: 'attendance', label: 'حضور و غیاب', icon: Users },
    { id: 'quiz-results', label: 'نتایج کوییزها', icon: ClipboardList },
  ];

  return (
    <aside className="w-full md:w-64 flex-shrink-0">
      <div className="glass-panel p-4 rounded-3xl sticky top-28">
        <h2 className="text-xl font-black text-slate-900 mb-6 px-4">پنل مدیریت</h2>
        <nav className="flex flex-col gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { 
                setActiveTab(tab.id); 
                setSelectedCourse(null); 
                setIsAddingVideo(false); 
              }}
              className={`flex items-center gap-3 w-full px-4 py-3 rounded-2xl font-bold transition-all duration-300 ${
                activeTab === tab.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
}