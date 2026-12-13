// src/components/admin/AdminClasses.tsx
'use client';
import { useState, useEffect } from 'react';
import { Plus, School, Users, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

export default function AdminClasses() {
  // تمام Hooks درون کامپوننت
  const [classes, setClasses] = useState<any[]>([]);
  const [newClassName, setNewClassName] = useState('');
  const [expandedClass, setExpandedClass] = useState<string | null>(null);

  // دریافت لیست کلاس‌ها از API
  useEffect(() => {
    fetch('/api/admin/classes')
      .then(res => res.json())
      .then(data => setClasses(data))
      .catch(err => console.error('خطا در دریافت کلاس‌ها', err));
  }, []);

  // افزودن کلاس جدید
  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    try {
      const res = await fetch('/api/admin/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newClassName }),
      });

      if (res.ok) {
        // رفرش لیست کلاس‌ها
        const updatedClasses = await fetch('/api/admin/classes').then(r => r.json());
        setClasses(updatedClasses);
        setNewClassName('');
      }
    } catch (err) {
      alert('خطا در ایجاد کلاس');
    }
  };

  // حذف کلاس
  const handleDeleteClass = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('آیا از حذف این کلاس مطمئن هستید؟')) return;

    try {
      const res = await fetch(`/api/admin/classes?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setClasses(classes.filter(c => c.id !== id));
      } else {
        alert('حذف کلاس ممکن نیست. احتمالاً دروسی به آن وابسته هستند.');
      }
    } catch (err) {
      alert('خطا در حذف کلاس');
    }
  };

  return (
    <div className="animate-in fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-slate-900 mb-2">مدیریت کلاس‌ها</h1>
        <p className="text-slate-500 text-sm">کلاس‌ها را تعریف کنید و تعداد دانش‌آموزان را مشاهده کنید.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* فرم افزودن کلاس */}
        <div className="lg:col-span-1">
          <div className="glass-panel p-6 rounded-3xl sticky top-28">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-600" />
              تعریف کلاس جدید
            </h3>
            <form onSubmit={handleAddClass} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">نام کلاس</label>
                <input 
                  type="text" 
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="مثلا: دوازدهم ریاضی"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-slate-900 outline-none text-sm"
                />
              </div>
              <button type="submit" className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors">
                افزودن کلاس
              </button>
            </form>
          </div>
        </div>

        {/* لیست کلاس‌ها (آکاردئونی) */}
        <div className="lg:col-span-2 space-y-4">
          {classes.length === 0 ? (
            <div className="glass-panel p-8 rounded-3xl text-center text-slate-500">
              هنوز کلاسی تعریف نشده است.
            </div>
          ) : (
            classes.map((cls) => {
              const isExpanded = expandedClass === cls.id;
              
              return (
                <div key={cls.id} className="glass-panel rounded-3xl overflow-hidden transition-all duration-300">
                  
                  {/* هدر کلاس */}
                  <div 
                    onClick={() => setExpandedClass(isExpanded ? null : cls.id)}
                    className="p-5 flex items-center justify-between cursor-pointer hover:bg-white/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <School className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-800">{cls.name}</h3>
                        <p className="text-sm text-slate-500 font-medium flex items-center gap-1">
                          <Users className="w-4 h-4" /> 
                          {cls._count?.students || 0} دانش‌آموز
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <button 
                        onClick={(e) => handleDeleteClass(cls.id, e)} 
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                      {isExpanded ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                    </div>
                  </div>

                  {/* محتوای باز شونده */}
                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-white/40 p-5 animate-in slide-in-from-top-2">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white p-4 rounded-xl border border-slate-100 text-center">
                          <p className="text-sm text-slate-500 mb-1">تعداد دانش‌آموز</p>
                          <p className="text-xl font-black text-slate-800">{cls._count?.students || 0}</p>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-slate-100 text-center">
                          <p className="text-sm text-slate-500 mb-1">تعداد دروس</p>
                          <p className="text-xl font-black text-slate-800">{cls._count?.courses || 0}</p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-400 text-center mt-3">
                        برای مشاهده لیست دانش‌آموزان، به بخش «مدیریت کاربران» بروید.
                      </p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}