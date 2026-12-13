// src/components/teacher/VideoEditModal.tsx
'use client';
import { Edit3, X, HelpCircle, Plus, Save, FileText } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Props {
  video: any;
  onClose: () => void;
  onSave: (updatedVideo: any) => void;
}

export default function VideoEditModal({ video, onClose, onSave }: Props) {
  const [editData, setEditData] = useState({
    ...video,
    duration: video.duration || '',
    quizTime: video.quizTime || 0,
    quizzes: video.quizzes || [],
    resources: video.resources || [],
    status: video.status || 'published', // <-- اضافه شدن وضعیت
  });

  // جلوگیری از اسکرول شدن صفحه پس‌زمینه
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const addResource = () => {
    setEditData(prev => ({
      ...prev,
      resources: [...prev.resources, { id: Date.now(), title: '', url: '', type: 'link' }]
    }));
  };

  return (
    // z-[100] برای قرار گرفتن روی هدر
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* هدر مودال (ثابت) */}
        <div className="bg-white border-b border-slate-100 p-5 flex justify-between items-center flex-shrink-0">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Edit3 className="w-5 h-5 text-indigo-600" /> ویرایش جلسه
          </h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* بدنه مودال (اسکرول‌شونده) */}
        <div className="p-6 space-y-6 overflow-y-auto">
          
          {/* ردیف اول: عنوان و مدت زمان */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">عنوان جلسه</label>
              <input 
                type="text" 
                value={editData.title} 
                onChange={(e) => setEditData({ ...editData, title: e.target.value })} 
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-sm" 
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">مدت زمان (مثلاً 25:00)</label>
              <input 
                type="text" 
                value={editData.duration} 
                onChange={(e) => setEditData({ ...editData, duration: e.target.value })} 
                placeholder="25:00" 
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-sm dir-ltr text-left" 
              />
            </div>
          </div>

          {/* ردیف دوم: لینک و وضعیت */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">لینک مستقیم ویدیو</label>
              <input 
                type="url" 
                value={editData.url || ''} 
                onChange={(e) => setEditData({ ...editData, url: e.target.value })} 
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-sm dir-ltr text-left" 
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">وضعیت انتشار</label>
              <select 
                value={editData.status} 
                onChange={(e) => setEditData({ ...editData, status: e.target.value })} 
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-sm font-bold bg-slate-50 cursor-pointer"
              >
                <option value="published">منتشر شده (قابل مشاهده برای دانش‌آموز)</option>
                <option value="draft">پیش‌نویس (مخفی از دانش‌آموز)</option>
              </select>
            </div>
          </div>

          {/* بخش آزمون‌ها */}
          <div className="border-t border-slate-100 pt-5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-indigo-500" /> آزمون‌های حین ویدیو
              </h3>
              <button
                onClick={() => setEditData({
                  ...editData,
                  quizzes: [...editData.quizzes, { id: `q-${Date.now()}`, time: 60, question: '', options: ['', '', '', ''], correct: 0 }]
                })}
                className="text-sm font-bold bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg flex items-center gap-1 hover:bg-indigo-100 transition-colors"
              >
                <Plus className="w-4 h-4" /> افزودن سوال
              </button>
            </div>

            {editData.quizzes.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-3 bg-slate-50 rounded-xl">هیچ آزمونی تنظیم نشده است.</p>
            ) : (
              <div className="space-y-3">
                {editData.quizzes.map((quiz: any, index: number) => (
                  <div key={index} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 relative group">
                    <button
                      onClick={() => setEditData({ ...editData, quizzes: editData.quizzes.filter((_: any, i: number) => i !== index) })}
                      className="absolute -top-2 -left-2 bg-red-100 text-red-600 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm z-10"
                    >
                      <X className="w-3 h-3" />
                    </button>

                    <div className="flex gap-3 mb-2">
                      <div className="w-24">
                        <label className="block text-xs font-bold text-slate-500 mb-1">دقیقه</label>
                        <input 
                          type="number" 
                          value={quiz.time ? Math.floor(quiz.time / 60) : 0} 
                          onChange={(e) => {
                            const newQ = [...editData.quizzes]; 
                            newQ[index].time = Number(e.target.value) * 60; 
                            setEditData({ ...editData, quizzes: newQ });
                          }} 
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-sm dir-ltr text-center" 
                        />
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs font-bold text-slate-500 mb-1">متن سوال</label>
                        <input 
                          type="text" 
                          placeholder="سوال خود را بنویسید..." 
                          value={quiz.question} 
                          onChange={(e) => {
                            const newQ = [...editData.quizzes]; newQ[index].question = e.target.value; setEditData({ ...editData, quizzes: newQ });
                          }} 
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-sm" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {quiz.options.map((opt: string, optIdx: number) => (
                        <div key={optIdx} className="flex items-center gap-2 bg-white px-2 py-1.5 rounded-lg border border-slate-200">
                          <input 
                            type="radio" 
                            name={`correct-${index}`} 
                            checked={quiz.correct === optIdx} 
                            onChange={() => {
                              const newQ = [...editData.quizzes]; newQ[index].correct = optIdx; setEditData({ ...editData, quizzes: newQ });
                            }} 
                            className="accent-emerald-500 w-3.5 h-3.5 cursor-pointer" 
                          />
                          <input 
                            type="text" 
                            placeholder={`گزینه ${optIdx + 1}`} 
                            value={opt} 
                            onChange={(e) => {
                              const newQ = [...editData.quizzes]; newQ[index].options[optIdx] = e.target.value; setEditData({ ...editData, quizzes: newQ });
                            }} 
                            className="bg-transparent text-sm w-full outline-none" 
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* بخش منابع */}
          <div className="border-t border-slate-100 pt-5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-500" /> منابع و فایل‌های ضمیمه
              </h3>
              <button
                onClick={addResource}
                className="text-sm font-bold bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-lg flex items-center gap-1 hover:bg-emerald-100 transition-colors"
              >
                <Plus className="w-4 h-4" /> افزودن منبع
              </button>
            </div>

            {editData.resources.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-3 bg-slate-50 rounded-xl">هیچ منبعی اضافه نشده است.</p>
            ) : (
              <div className="space-y-2">
                {editData.resources.map((res: any, index: number) => (
                  <div key={index} className="flex gap-2 items-center bg-slate-50 p-2 rounded-xl border border-slate-200 relative group">
                    <button
                      onClick={() => setEditData({ ...editData, resources: editData.resources.filter((_: any, i: number) => i !== index) })}
                      className="absolute -top-2 -left-2 bg-red-100 text-red-600 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm z-10"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <input 
                      type="text" 
                      required 
                      placeholder="عنوان (مثلا: جزوه PDF)" 
                      value={res.title} 
                      onChange={(e) => { 
                        const newR = [...editData.resources]; newR[index].title = e.target.value; setEditData({ ...editData, resources: newR }); 
                      }} 
                      className="flex-1 px-2 py-1.5 rounded-lg border border-slate-200 text-sm" 
                    />
                    <input 
                      type="url" 
                      required 
                      placeholder="https://..." 
                      value={res.url} 
                      onChange={(e) => { 
                        const newR = [...editData.resources]; newR[index].url = e.target.value; setEditData({ ...editData, resources: newR }); 
                      }} 
                      className="flex-1 px-2 py-1.5 rounded-lg border border-slate-200 text-sm dir-ltr text-left" 
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* فوتر مودال (ثابت) */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 flex justify-end gap-3 flex-shrink-0">
          <button onClick={onClose} className="px-6 py-2.5 rounded-xl font-bold text-slate-600 hover:bg-slate-200 transition-colors">انصراف</button>
          <button onClick={() => onSave(editData)} className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all">
            <Save className="w-4 h-4" /> ذخیره تغییرات
          </button>
        </div>
      </div>
    </div>
  );
}