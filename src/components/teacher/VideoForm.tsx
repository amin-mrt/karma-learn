// src/components/teacher/VideoForm.tsx
'use client';
import { Video, X, Link as LinkIcon, Save, HelpCircle, Plus, FileText, Trash2, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';


interface Props {
  courseId: string;
  courseTitle: string;
  onCancel: () => void;
  onSave: (data: any) => void;
}

export default function VideoForm({ courseId, courseTitle, onCancel, onSave }: Props) {
  const [formData, setFormData] = useState({
    title: '',
    url: '',
    duration: '',
    quizTime: '',
    status: 'published', // <-- وضعیت پیش‌فرض
    quizzes: [] as any[],
    resources: [] as any[],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedQuizzes = formData.quizzes.map(q => ({
      ...q,
      time: Number(q.time) * 60
    }));

    onSave({
      ...formData,
      courseId,
      quizzes: formattedQuizzes,
      resources: formData.resources.filter(r => r.title && r.url),
    });
  };

  const addQuiz = () => {
    setFormData(prev => ({
      ...prev,
      quizzes: [...prev.quizzes, { id: Date.now(), time: '', question: '', options: ['', '', '', ''], correct: 0 }]
    }));
  };

  const addResource = () => {
    setFormData(prev => ({
      ...prev,
      resources: [...prev.resources, { id: Date.now(), title: '', url: '', type: 'link' }]
    }));
  };

  return (
    <div className="glass-panel p-6 md:p-8 rounded-3xl mb-8 border-2 border-indigo-100 shadow-xl shadow-indigo-500/10 animate-in zoom-in-95 duration-300">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Video className="w-5 h-5 text-indigo-500" />
          افزودن جلسه به «{courseTitle}»
        </h2>
        <button onClick={onCancel} className="p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* اطلاعات اصلی */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* عنوان */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">عنوان جلسه</label>
            <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="مثلا: درس ۱۲ - مشتق‌گیری" className="w-full px-5 py-3 rounded-xl bg-white/80 border border-slate-200 focus:border-indigo-500 outline-none text-sm" />
          </div>

          {/* مدت زمان */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">مدت زمان (مثلاً 25:00)</label>
            <input type="text" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} placeholder="25:00" className="w-full px-5 py-3 rounded-xl bg-white/80 border border-slate-200 focus:border-indigo-500 outline-none text-sm dir-ltr text-left" />
          </div>

          {/* وضعیت انتشار */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">وضعیت انتشار</label>
            <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full px-5 py-3 rounded-xl bg-white/80 border border-slate-200 focus:border-indigo-500 outline-none text-sm cursor-pointer">
              <option value="published">منتشر شده</option>
              <option value="draft">پیش‌نویس</option>
            </select>
          </div>
        </div>        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">لینک مستقیم ویدیو</label>
          <div className="relative">
            <LinkIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="url" required value={formData.url} onChange={(e) => setFormData({ ...formData, url: e.target.value })} placeholder="https://example.com/video.mp4" className="w-full pl-4 pr-10 py-3 rounded-xl bg-white/80 border border-slate-200 focus:border-indigo-500 outline-none text-sm dir-ltr text-left" />
          </div>
        </div>

        {/* بخش آزمون‌ها */}
        <div className="border-t border-slate-100 pt-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-indigo-500" /> آزمون‌های حین ویدیو
            </h3>
            <button type="button" onClick={addQuiz} className="text-sm font-bold bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg flex items-center gap-1 hover:bg-indigo-100 transition-colors">
              <Plus className="w-4 h-4" /> افزودن سوال
            </button>
          </div>

          {formData.quizzes.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4 bg-slate-50 rounded-xl">هیچ آزمونی تنظیم نشده است.</p>
          ) : (
            <div className="space-y-4">
              {formData.quizzes.map((quiz, index) => (
                <div key={quiz.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 relative group">
                  <button type="button" onClick={() => setFormData({ ...formData, quizzes: formData.quizzes.filter((_, i) => i !== index) })} className="absolute -top-2 -left-2 bg-red-100 text-red-600 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm z-10">
                    <X className="w-3 h-3" />
                  </button>

                  <div className="flex gap-4 mb-3">
                    <div className="w-32">
                      <label className="block text-xs font-bold text-slate-500 mb-1">زمان (دقیقه)</label>
                      <input type="number" required value={quiz.time} onChange={(e) => { const newQ = [...formData.quizzes]; newQ[index].time = e.target.value; setFormData({ ...formData, quizzes: newQ }); }} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm dir-ltr text-center" />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs font-bold text-slate-500 mb-1">متن سوال</label>
                      <input type="text" required placeholder="سوال خود را بنویسید..." value={quiz.question} onChange={(e) => { const newQ = [...formData.quizzes]; newQ[index].question = e.target.value; setFormData({ ...formData, quizzes: newQ }); }} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {quiz.options.map((opt: string, optIdx: number) => (
                      <div key={optIdx} className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200">
                        <input type="radio" name={`correct-${quiz.id}`} checked={quiz.correct === optIdx} onChange={() => { const newQ = [...formData.quizzes]; newQ[index].correct = optIdx; setFormData({ ...formData, quizzes: newQ }); }} className="accent-emerald-500 w-4 h-4 cursor-pointer" />
                        <input type="text" required placeholder={`گزینه ${optIdx + 1}`} value={opt} onChange={(e) => { const newQ = [...formData.quizzes]; newQ[index].options[optIdx] = e.target.value; setFormData({ ...formData, quizzes: newQ }); }} className="bg-transparent text-sm w-full outline-none" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* بخش منابع (فایل‌ها و لینک‌ها) */}
        <div className="border-t border-slate-100 pt-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-500" /> منابع و فایل‌های ضمیمه
            </h3>
            <button type="button" onClick={addResource} className="text-sm font-bold bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-lg flex items-center gap-1 hover:bg-emerald-100 transition-colors">
              <Plus className="w-4 h-4" /> افزودن منبع
            </button>
          </div>

          {formData.resources.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4 bg-slate-50 rounded-xl">هیچ منبعی اضافه نشده است.</p>
          ) : (
            <div className="space-y-3">
              {formData.resources.map((res, index) => (
                <div key={res.id} className="flex gap-3 items-center bg-slate-50 p-3 rounded-xl border border-slate-200 relative group">
                  <button type="button" onClick={() => setFormData({ ...formData, resources: formData.resources.filter((_, i) => i !== index) })} className="absolute -top-2 -left-2 bg-red-100 text-red-600 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm z-10">
                    <X className="w-3 h-3" />
                  </button>
                  <input type="text" required placeholder="عنوان (مثلا: جزوه PDF)" value={res.title} onChange={(e) => { const newR = [...formData.resources]; newR[index].title = e.target.value; setFormData({ ...formData, resources: newR }); }} className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm" />
                  <input type="url" required placeholder="https://..." value={res.url} onChange={(e) => { const newR = [...formData.resources]; newR[index].url = e.target.value; setFormData({ ...formData, resources: newR }); }} className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm dir-ltr text-left" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button type="button" onClick={onCancel} className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition-colors">انصراف</button>
          <button type="submit" className="flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-600/30 transition-all">
            <Save className="w-4 h-4" /> ذخیره و انتشار
          </button>
        </div>
      </form>
    </div>
  );
}