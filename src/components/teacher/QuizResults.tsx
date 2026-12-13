'use client';
import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Search } from 'lucide-react';

export default function QuizResults() {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/teacher/quiz-results')
      .then(res => res.json())
      .then(data => {
        setResults(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const filteredResults = results.filter(r => 
    r.user.name.includes(search) || 
    r.user.family.includes(search) || 
    r.quiz.lesson.course.title.includes(search)
  );

  if (loading) return <div className="p-10 text-center text-slate-500">در حال بارگذاری...</div>;

  return (
    <div className="animate-in fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black text-slate-900">نتایج کوییزها</h1>
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="جستجوی دانش‌آموز یا دوره..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-4 pr-10 py-2 rounded-xl border border-slate-200 bg-white/60 text-sm outline-none focus:border-indigo-500" 
          />
        </div>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-500 text-sm">
            <tr>
              <th className="p-4 font-bold">دانش‌آموز</th>
              <th className="p-4 font-bold">درس / جلسه</th>
              <th className="p-4 font-bold">سوال</th>
              <th className="p-4 font-bold">وضعیت</th>
              <th className="p-4 font-bold">تاریخ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredResults.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-400">هیچ نتیجه‌ای یافت نشد.</td>
              </tr>
            ) : (
              filteredResults.map((result) => (
                <tr key={result.id} className="hover:bg-white/40 transition-colors">
                  <td className="p-4 font-bold text-slate-800">
                    {result.user.name} {result.user.family}
                    <p className="text-xs text-slate-400 dir-ltr text-right mt-1">ID: {result.user.nationalId}</p>
                  </td>
                  <td className="p-4 text-sm text-slate-600">
                    {result.quiz.lesson.course.title}
                    <p className="text-xs text-slate-400 mt-1">{result.quiz.lesson.title}</p>
                  </td>
                  <td className="p-4 text-sm text-slate-600 max-w-xs truncate">{result.quiz.question}</td>
                  <td className="p-4">
                    {result.isCorrect ? (
                      <span className="flex items-center gap-1.5 text-emerald-600 text-sm font-bold bg-emerald-50 px-3 py-1 rounded-full w-fit">
                        <CheckCircle2 className="w-4 h-4" /> صحیح
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-red-600 text-sm font-bold bg-red-50 px-3 py-1 rounded-full w-fit">
                        <XCircle className="w-4 h-4" /> غلط
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-sm text-slate-500">
                    {new Date(result.createdAt).toLocaleDateString('fa-IR')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}