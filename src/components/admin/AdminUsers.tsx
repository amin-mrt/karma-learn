// src/components/admin/AdminUsers.tsx
'use client';
import { useState, useEffect } from 'react';
import { UploadCloud, UserPlus, FileSpreadsheet, CheckCircle2, X, AlertCircle, Trash2, User, Edit3,Save } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function AdminUsers() {
  const [activeSubTab, setActiveSubTab] = useState('students');
  const [classes, setClasses] = useState<any[]>([]);
  
  // استیت‌های دانش‌آموزان
  const [students, setStudents] = useState<any[]>([]);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [manualForm, setManualForm] = useState({ name: '', family: '', nationalId: '', className: '' });
  // استیت‌های دبیران
  const [teachers, setTeachers] = useState<any[]>([]);
  const [teacherForm, setTeacherForm] = useState({ name: '', family: '', nationalId: '' });

  //ویرایش دبیران
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<any>(null);

  // ✅ دریافت داده‌ها از API
  useEffect(() => {
    fetchStudents();
    fetchTeachers();
    fetchClasses()
  }, []);

  useEffect(() => {
  if (classes.length > 0 && !manualForm.className) {
    setManualForm(prev => ({ ...prev, className: classes[0].name }));
  }
  }, [classes]);
  
  const fetchStudents = async () => {
    const res = await fetch('/api/admin/students');
    const data = await res.json();
    setStudents(data);
  };

  const fetchTeachers = async () => {
    const res = await fetch('/api/admin/teachers');
    const data = await res.json();
    setTeachers(data);
  };

  const fetchClasses = async () => {
  const res = await fetch('/api/admin/classes');
  const data = await res.json();
  setClasses(data);
  };
  
  // --- منطق اکسل ---
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setParsedData([]);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const bstr = event.target?.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];
        
        if (jsonData.length > 0) {
          const firstRow = jsonData[0];
          if (!firstRow.name || !firstRow.family || !firstRow.nationalId || !firstRow.className) {
            setError('ساختار فایل اشتباه است. ستون‌ها باید name, family, nationalId, className باشند.');
            return;
          }
        }
        setParsedData(jsonData);
      } catch (err) {
        setError('خطا در خواندن فایل. لطفا از فرمت xlsx استفاده کنید.');
      }
    };
    reader.readAsBinaryString(file);
  };
// تایید آپلود با اکسل
  const confirmExcelUpload = async () => {
    try {
      const res = await fetch('/api/admin/students/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ students: parsedData }),
      });
      const result = await res.json();
      
      if (res.ok) {
        alert(`${result.count} دانش‌آموز با موفقیت اضافه شد.`);
        await fetchStudents(); // رفرش لیست
        setParsedData([]);
      } else {
        alert(result.error || 'خطا در آپلود گروهی');
      }
    } catch (err) {
      alert('خطا در ارتباط با سرور');
    }
  };

  //نمونه فایل اکسل
    const downloadSampleExcel = () => {
    const sampleData = [
      { name: 'آریا', family: 'رضایی', nationalId: '0012345678', className: 'دهم تجربی' },
    ];
    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    
    // تنظیم عرض ستون‌ها
    worksheet['!cols'] = [
      { wch: 15 }, // name
      { wch: 15 }, // family
      { wch: 15 }, // nationalId
      { wch: 20 }, // className
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'نمونه');
    XLSX.writeFile(workbook, 'نمونه_فایل_دانش‌آموزان.xlsx');
  };

  // --- منطق ثبت دستی دانش‌آموز ---
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(manualForm),
      });
      
      if (res.ok) {
        await fetchStudents(); // رفرش لیست
        setIsModalOpen(false);
        setManualForm({ name: '', family: '', nationalId: '', className: classes[0]?.name || '' });
      } else {
        const data = await res.json();
        alert(data.error || 'خطا در ثبت');
      }
    } catch (err) {
      alert('خطا در ارتباط با سرور');
    }
  };

  // --- منطق ثبت دبیر ---
  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(teacherForm),
      });

      if (res.ok) {
        await fetchTeachers(); // رفرش لیست معلمان
        setTeacherForm({ name: '', family: '', nationalId: '' });
      } else {
        const data = await res.json();
        alert(data.error || 'خطا در ثبت دبیر');
      }
    } catch (err) {
      alert('خطا در ارتباط با سرور');
    }
  };

  // --- حذف کاربران ---
  const deleteStudent = async (id: string) => {
    if (!confirm('آیا از حذف این دانش‌آموز مطمئن هستید؟')) return;
    try {
      const res = await fetch(`/api/admin/students?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setStudents(students.filter(s => s.id !== id));
      } else {
        alert('خطا در حذف دانش‌آموز');
      }
    } catch (err) {
      alert('خطا در ارتباط با سرور');
    }
  };

  const deleteTeacher = async (id: string) => {
    if (!confirm('آیا از حذف این دبیر مطمئن هستید؟')) return;
    try {
      const res = await fetch(`/api/admin/teachers?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setTeachers(teachers.filter(t => t.id !== id));
      } else {
        alert('خطا در حذف دبیر');
      }
    } catch (err) {
      alert('خطا در ارتباط با سرور');
    }
  };

    const handleUpdateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/teachers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingTeacher),
      });

      if (res.ok) {
        await fetchTeachers(); // رفرش لیست
        setIsTeacherModalOpen(false);
        setEditingTeacher(null);
      } else {
        const data = await res.json();
        alert(data.error || 'خطا در ویرایش دبیر');
      }
    } catch (err) {
      alert('خطا در ارتباط با سرور');
    }
  };

  return (
    <div className="animate-in fade-in">
      {/* تب‌ها */}
      <div className="flex gap-4 mb-8 border-b border-slate-200">
        <button onClick={() => setActiveSubTab('students')} className={`pb-3 px-2 font-bold transition-colors ${activeSubTab === 'students' ? 'text-slate-900 border-b-2 border-slate-900' : 'text-slate-500'}`}>
          مدیریت دانش‌آموزان ({students.length})
        </button>
        <button onClick={() => setActiveSubTab('teachers')} className={`pb-3 px-2 font-bold transition-colors ${activeSubTab === 'teachers' ? 'text-slate-900 border-b-2 border-slate-900' : 'text-slate-500'}`}>
          مدیریت دبیران ({teachers.length})
        </button>
      </div>

      {/* ==================== تب دانش‌آموزان ==================== */}
      {activeSubTab === 'students' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* آپلود اکسل */}
            <div className="glass-panel p-8 rounded-3xl border-2 border-dashed border-slate-300 hover:border-indigo-400 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-4">
                <FileSpreadsheet className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">افزودن گروهی با اکسل</h3>
              <p className="text-sm text-slate-500 mb-4">فایل باید شامل ستون‌های name, family, nationalId, className باشد.</p>
                            <div className="flex flex-col sm:flex-row items-center gap-3 mt-2">
                <label className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 w-full sm:w-auto justify-center">
                  <UploadCloud className="w-5 h-5" /> انتخاب فایل اکسل
                  <input type="file" accept=".xlsx, .xls" className="hidden" onChange={handleFileUpload} />
                </label>
                
                <button 
                  onClick={downloadSampleExcel}
                  className="bg-white border-2 border-slate-200 text-slate-700 hover:bg-slate-50 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 w-full sm:w-auto justify-center"
                >
                  <FileSpreadsheet className="w-5 h-5" /> دانلود فایل نمونه
                </button>
              </div>
              {error && <p className="text-red-600 text-sm font-bold mt-4"><AlertCircle className="w-4 h-4 inline mr-1"/> {error}</p>}
            </div>

            {/* ثبت دستی */}
            <div className="glass-panel p-8 rounded-3xl flex flex-col justify-center text-center items-center">
              <div className="w-16 h-16 bg-slate-100 text-slate-600 rounded-full flex items-center justify-center mb-4">
                <UserPlus className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">ثبت‌نام دستی دانش‌آموز</h3>
              <p className="text-sm text-slate-500 mb-6">افزودن تک‌تک دانش‌آموزان به سیستم.</p>
              <button onClick={() => setIsModalOpen(true)} className="border-2 border-slate-200 text-slate-700 hover:bg-slate-50 px-6 py-3 rounded-xl font-bold transition-all w-full md:w-auto">
                افزودن دانش‌آموز جدید
              </button>
            </div>
          </div>

          {/* پیش‌نمایش اکسل */}
          {parsedData.length > 0 && (
            <div className="glass-panel p-6 rounded-3xl animate-in slide-in-from-bottom-4 border-2 border-indigo-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-800">پیش‌نمایش فایل ({parsedData.length} نفر)</h3>
                <div className="flex gap-2">
                  <button onClick={() => setParsedData([])} className="px-4 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-100">انصراف</button>
                  <button onClick={confirmExcelUpload} className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" /> تایید و ثبت
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto max-h-60 rounded-xl border border-slate-100">
                <table className="w-full text-right text-sm">
                  <thead className="bg-slate-50 text-slate-500"><tr><th className="p-3">نام</th><th className="p-3">خانوادگی</th><th className="p-3">کد ملی</th><th className="p-3">کلاس</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsedData.map((row, idx) => (
                      <tr key={idx}><td className="p-3">{row.name}</td><td className="p-3">{row.family}</td><td className="p-3 dir-ltr">{row.nationalId}</td><td className="p-3">{row.className}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* جدول لیست دانش‌آموزان */}
          <div className="glass-panel rounded-3xl overflow-hidden">
            <table className="w-full text-right">
              <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-500 text-sm">
                <tr>
                  <th className="p-4 font-bold">دانش‌آموز</th>
                  <th className="p-4 font-bold">کد ملی</th>
                  <th className="p-4 font-bold">کلاس</th>
                  <th className="p-4 font-bold">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.length === 0 ? (
                  <tr><td colSpan={4} className="p-8 text-center text-slate-400">هیچ دانش‌آموزی یافت نشد.</td></tr>
                ) : (
                  students.map((student) => (
                    <tr key={student.id} className="hover:bg-white/40 transition-colors group">
                      <td className="p-4 font-bold text-slate-800 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-sm"><User className="w-4 h-4"/></div>
                        {student.name} {student.family}
                      </td>
                      <td className="p-4 text-sm text-slate-600 dir-ltr text-right">{student.nationalId}</td>
                      <td className="p-4 text-sm text-slate-600">{student.className || 'نامشخص'}</td>
                      <td className="p-4">
                        <button onClick={() => deleteStudent(student.id)} className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors" title="حذف">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== تب دبیران ==================== */}
      {activeSubTab === 'teachers' && (
        <div className="space-y-6">
          {/* فرم تعریف دبیر (تمام عرض) */}
          <div className="glass-panel p-6 md:p-8 rounded-3xl">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              تعریف دبیر جدید
            </h3>

            <form onSubmit={handleTeacherSubmit} className="flex flex-col lg:flex-row gap-4 items-end">
              <div className="flex-1 w-full">
                <label className="block text-sm font-bold text-slate-700 mb-2">نام</label>
                <input 
                  type="text" 
                  required 
                  placeholder="مثلا: محمد" 
                  value={teacherForm.name} 
                  onChange={(e) => setTeacherForm({...teacherForm, name: e.target.value})} 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 transition-colors" 
                />
              </div>
              
              <div className="flex-1 w-full">
                <label className="block text-sm font-bold text-slate-700 mb-2">نام خانوادگی</label>
                <input 
                  type="text" 
                  required 
                  placeholder="مثلا: محمدی" 
                  value={teacherForm.family} 
                  onChange={(e) => setTeacherForm({...teacherForm, family: e.target.value})} 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 transition-colors" 
                />
              </div>

              <div className="flex-1 w-full">
                <label className="block text-sm font-bold text-slate-700 mb-2">کد ملی / پرسنلی</label>
                <input 
                  type="text" 
                  required 
                  placeholder="۱۲۳۴۵۶۷۸۹" 
                  value={teacherForm.nationalId} 
                  onChange={(e) => setTeacherForm({...teacherForm, nationalId: e.target.value})} 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 transition-colors dir-ltr text-left" 
                />
              </div>

              <div className="w-full lg:w-auto">
                <button 
                  type="submit" 
                  className="w-full lg:w-auto bg-slate-900 text-white font-bold px-8 py-3 rounded-xl hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  ثبت دبیر در سیستم
                </button>
              </div>
            </form>
          </div>

          {/* جدول لیست دبیران */}
          <div className="glass-panel rounded-3xl overflow-hidden">
            <table className="w-full text-right">
              <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-500 text-sm">
                <tr>
                  <th className="p-4 font-bold">نام دبیر</th>
                  <th className="p-4 font-bold">کد ملی / پرسنلی</th>
                  <th className="p-4 font-bold">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teachers.length === 0 ? (
                  <tr><td colSpan={3} className="p-8 text-center text-slate-400">هیچ دبیری یافت نشد.</td></tr>
                ) : (
                  teachers.map((teacher) => (
                    <tr key={teacher.id} className="hover:bg-white/40 transition-colors group">
                      <td className="p-4 font-bold text-slate-800 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm"><User className="w-4 h-4"/></div>
                        {teacher.name} {teacher.family}
                      </td>
                      <td className="p-4 text-sm text-slate-600 dir-ltr text-right">{teacher.nationalId}</td>
                                            <td className="p-4 flex items-center gap-2">
                        {/* دکمه ویرایش */}
                        <button 
                          onClick={() => { 
                            setEditingTeacher(teacher); 
                            setIsTeacherModalOpen(true); 
                          }} 
                          className="p-2 rounded-lg bg-indigo-50 text-indigo-500 hover:bg-indigo-100 transition-colors" 
                          title="ویرایش"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {/* دکمه حذف */}
                        <button onClick={() => deleteTeacher(teacher.id)} className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors" title="حذف">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== مودال ثبت دستی دانش‌آموز ==================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">ثبت‌نام دستی دانش‌آموز</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full"><X className="w-5 h-5 text-slate-500"/></button>
            </div>
            <form onSubmit={handleManualSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">نام</label>
                  <input type="text" required value={manualForm.name} onChange={(e) => setManualForm({...manualForm, name: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">نام خانوادگی</label>
                  <input type="text" required value={manualForm.family} onChange={(e) => setManualForm({...manualForm, family: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">کد ملی</label>
                <input type="text" required value={manualForm.nationalId} onChange={(e) => setManualForm({...manualForm, nationalId: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm dir-ltr text-left" />
              </div>
                            <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">کلاس</label>
                <select 
                  required 
                  value={manualForm.className} 
                  onChange={(e) => setManualForm({...manualForm, className: e.target.value})} 
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm bg-white cursor-pointer"
                >
                  {classes.length === 0 ? (
                    <option value="">در حال بارگذاری کلاس‌ها...</option>
                  ) : (
                    classes.map((cls) => (
                      <option key={cls.id} value={cls.name}>{cls.name}</option>
                    ))
                  )}
                </select>
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 mt-2">ثبت دانش‌آموز</button>
            </form>
          </div>
        </div>
      )}

            {/* ==================== مودال ویرایش دبیر ==================== */}
      {isTeacherModalOpen && editingTeacher && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-indigo-600" /> ویرایش اطلاعات دبیر
              </h3>
              <button onClick={() => setIsTeacherModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full"><X className="w-5 h-5 text-slate-500"/></button>
            </div>
            <form onSubmit={handleUpdateTeacher} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">نام</label>
                  <input type="text" required value={editingTeacher.name} onChange={(e) => setEditingTeacher({...editingTeacher, name: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">نام خانوادگی</label>
                  <input type="text" required value={editingTeacher.family} onChange={(e) => setEditingTeacher({...editingTeacher, family: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">کد ملی</label>
                <input type="text" required value={editingTeacher.nationalId} onChange={(e) => setEditingTeacher({...editingTeacher, nationalId: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 text-sm dir-ltr text-left" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 mt-2 flex items-center justify-center gap-2">
                <Save className="w-4 h-4" /> ذخیره تغییرات
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}