// src/components/admin/AdminCourses.tsx
'use client';
import { useState, useEffect } from 'react';
import { 
  Plus, BookOpen, UserCheck, Trash2, Edit3, ChevronDown, ChevronUp, 
  Users, X, Save 
} from 'lucide-react';

export default function AdminCourses() {
  // تمام Hooks درون کامپوننت تعریف می‌شوند
  const [courses, setCourses] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);

  // استیت‌های فرم ایجاد
  const [newCourseName, setNewCourseName] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState('');

  // استیت‌های ویرایش
  const [editingCourse, setEditingCourse] = useState<any>(null);
  const [editTeacherId, setEditTeacherId] = useState('');

  // استیت برای آکاردئون
  const [expandedClass, setExpandedClass] = useState<string | null>(null);

  // ✅ دریافت اطلاعات از API هنگام لود شدن صفحه
  useEffect(() => {
    // دریافت دروس
    fetch('/api/admin/courses')
      .then(res => res.json())
      .then(data => setCourses(data));
    
    // دریافت کلاس‌ها
    fetch('/api/admin/classes')
      .then(res => res.json())
      .then(data => {
        setClasses(data);
        if (data.length > 0) {
          setSelectedClassId(data[0].id); // انتخاب اولین کلاس به عنوان پیش‌فرض
          setExpandedClass(data[0].id);   // باز کردن اولین کلاس
        }
      });
    
    // دریافت معلمان
    fetch('/api/admin/teachers')
      .then(res => res.json())
      .then(data => setTeachers(data));
  }, []);

  // --- افزودن درس جدید ---
  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim() || !selectedClassId) return;

    try {
      const res = await fetch('/api/admin/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newCourseName,
          classId: selectedClassId,
          teacherId: selectedTeacherId || null,
        }),
      });

      if (res.ok) {
        // رفرش لیست دروس
        const updatedCourses = await fetch('/api/admin/courses').then(r => r.json());
        setCourses(updatedCourses);
        setNewCourseName('');
        setSelectedTeacherId('');
        setExpandedClass(selectedClassId);
      }
    } catch (err) {
      alert('خطا در ایجاد درس');
    }
  };

  // --- حذف درس ---
  const handleDeleteCourse = async (id: string) => {
    if (!confirm('آیا از حذف این درس مطمئن هستید؟')) return;
    
    try {
      const res = await fetch(`/api/admin/courses?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setCourses(courses.filter(c => c.id !== id));
      }
    } catch (err) {
      alert('خطا در حذف درس');
    }
  };

  // --- ذخیره ویرایش (تغییر دبیر) ---
  const handleSaveEdit = async () => {
    try {
      const res = await fetch('/api/admin/courses', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingCourse.id,
          teacherId: editTeacherId || null,
        }),
      });

      if (res.ok) {
        // رفرش لیست دروس
        const updatedCourses = await fetch('/api/admin/courses').then(r => r.json());
        setCourses(updatedCourses);
        setEditingCourse(null);
      }
    } catch (err) {
      alert('خطا در ویرایش درس');
    }
  };

  // پیدا کردن نام دبیر
  const getTeacherName = (id: string | null) => {
    if (!id) return 'بدون دبیر';
    const teacher = teachers.find(t => t.id === id);
    return teacher ? `${teacher.name} ${teacher.family || ''}` : 'نامشخص';
  };

  return (
    <div className="animate-in fade-in grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* ==================== فرم ایجاد درس (سمت راست) ==================== */}
      <div className="lg:col-span-1">
        <div className="glass-panel p-6 rounded-3xl sticky top-28">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-600" /> تعریف درس جدید
          </h3>
          
          <form onSubmit={handleAddCourse} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">نام درس</label>
              <input 
                type="text" 
                value={newCourseName}
                onChange={(e) => setNewCourseName(e.target.value)}
                placeholder="مثلا: ریاضی ۲"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">کلاس مربوطه</label>
              <select 
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-sm bg-white cursor-pointer"
              >
                {classes.length === 0 && <option value="">در حال بارگذاری...</option>}
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">دبیر (اختیاری)</label>
              <select 
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-sm bg-white cursor-pointer"
              >
                <option value="">بدون دبیر</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name} {t.family}</option>)}
              </select>
            </div>

            <button type="submit" className="w-full bg-slate-900 text-white font-bold py-3.5 rounded-xl hover:bg-slate-800 transition-colors mt-2">
              ایجاد درس
            </button>
          </form>
        </div>
      </div>

      {/* ==================== آکاردئون دروس هر کلاس (سمت چپ) ==================== */}
      <div className="lg:col-span-2 space-y-4">
        <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" /> لیست دروس به تفکیک کلاس
        </h3>

        {classes.length === 0 ? (
          <div className="glass-panel p-8 rounded-3xl text-center text-slate-500">
            هنوز کلاسی تعریف نشده است. ابتدا از بخش «مدیریت کلاس‌ها» کلاس بسازید.
          </div>
        ) : (
          classes.map((cls) => {
            const classCourses = courses.filter(c => c.classId === cls.id);
            const isExpanded = expandedClass === cls.id;

            return (
              <div key={cls.id} className="glass-panel rounded-3xl overflow-hidden transition-all duration-300">
                
                {/* هدر کلاس */}
                <div 
                  onClick={() => setExpandedClass(isExpanded ? null : cls.id)}
                  className="p-5 flex items-center justify-between cursor-pointer hover:bg-white/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{cls.name}</h4>
                      <p className="text-xs text-slate-500 font-medium">{classCourses.length} درس تعریف شده</p>
                    </div>
                  </div>
                  {isExpanded ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </div>

                {/* محتوای باز شونده (لیست دروس) */}
                {isExpanded && (
                  <div className="border-t border-slate-100 bg-white/40 p-4 animate-in slide-in-from-top-2 space-y-3">
                    {classCourses.length === 0 ? (
                      <p className="text-center text-slate-400 text-sm py-4">هیچ درسی برای این کلاس تعریف نشده است.</p>
                    ) : (
                      classCourses.map((course) => (
                        <div key={course.id} className="bg-white p-4 rounded-xl border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 group">
                          
                          <div className="flex items-center gap-3">
                            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                            <span className="font-bold text-slate-800 text-sm">{course.title}</span>
                          </div>

                          <div className="flex items-center gap-3">
                            {course.teacherId ? (
                              <span className="flex items-center gap-1 text-xs font-bold bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-lg">
                                <UserCheck className="w-3.5 h-3.5" />
                                {getTeacherName(course.teacherId)}
                              </span>
                            ) : (
                              <span className="text-xs font-bold bg-slate-100 text-slate-500 px-3 py-1.5 rounded-lg">بدون دبیر</span>
                            )}

                            <div className="flex gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => { setEditingCourse(course); setEditTeacherId(course.teacherId || ''); }}
                                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" title="ویرایش"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteCourse(course.id)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="حذف"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ==================== مودال ویرایش درس ==================== */}
      {editingCourse && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95">
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 flex items-center gap-2"><Edit3 className="w-5 h-5 text-indigo-600"/> ویرایش درس</h3>
              <button onClick={() => setEditingCourse(null)} className="p-2 hover:bg-slate-100 rounded-full"><X className="w-5 h-5 text-slate-500"/></button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">نام درس</label>
                <input type="text" disabled value={editingCourse.title} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">تغییر دبیر</label>
                <select 
                  value={editTeacherId} 
                  onChange={(e) => setEditTeacherId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none text-sm bg-white cursor-pointer"
                >
                  <option value="">بدون دبیر</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.name} {t.family}</option>)}
                </select>
              </div>
              <button onClick={handleSaveEdit} className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 mt-2 flex items-center justify-center gap-2">
                <Save className="w-4 h-4" /> ذخیره تغییرات
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}