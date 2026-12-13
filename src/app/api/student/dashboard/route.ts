// src/app/api/student/dashboard/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;

    if (!userId) {
      return NextResponse.json({ error: 'کاربر یافت نشد' }, { status: 401 });
    }

    // ۱. دریافت اطلاعات دانش‌آموز و کلاس او
    const student = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        class: {
          include: {
            courses: {
              include: {
                lessons: true, // تمام جلسات دروس
                teacher: true, // نام معلم
              },
            },
          },
        },
        attendances: {
          where: { isPresent: true }, // فقط حضورها
        },
        quizResults: true,
      },
    });

    if (!student) {
      return NextResponse.json({ error: 'دانش‌آموز یافت نشد' }, { status: 404 });
    }

    // ۲. محاسبه آمار حضور
    const totalAttendances = await prisma.attendance.count({ where: { userId } });
    const presentAttendances = student.attendances.length;
    const attendanceRate = totalAttendances > 0
      ? Math.round((presentAttendances / totalAttendances) * 100)
      : 0;
    const totalQuizzesAnswered = student.quizResults.length;
    const correctQuizzes = student.quizResults.filter(q => q.isCorrect).length;
    // ۳. فرمت کردن دوره‌ها
    const courses = (student.class?.courses.map(course => {
      const totalLessons = course.lessons.length;

      // پیدا کردن جلساتی که دانش‌آموز دیده است (بر اساس حضور)
      const watchedLessonIds = student.attendances
        .filter(att => course.lessons.some(l => l.id === att.lessonId))
        .map(att => att.lessonId);

      const completedLessons = watchedLessonIds.length;
      const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

      // پیدا کردن جلسه بعدی (اولین جلسه‌ای که دیده نشده)
      const nextLesson = course.lessons.find(l => !watchedLessonIds.includes(l.id));

      return {
        id: course.id,
        title: course.title,
        instructor: `${course.teacher?.name || 'استاد'} ${course.teacher?.family || ''}`,
        progress,
        totalLessons,
        completedLessons,
        nextLesson: nextLesson ? nextLesson.title : 'دوره تکمیل شده!',
        nextLessonId: nextLesson?.id || null,
        color: 'from-blue-500 to-indigo-500', // رنگ ثابت برای همه
      };
    }) || []).slice(0, 3);

    // ۴. پیدا کردن جلسه پیشنهادی (اولین جلسه دیده نشده از اولین دوره)
    const suggestedLesson = courses.find(c => c.nextLessonId);

    return NextResponse.json({
      studentName: student.name,
      attendanceRate,
      totalQuizzesAnswered,
      correctQuizzes,
      courses,
      suggestedLesson: suggestedLesson ? {
        courseId: suggestedLesson.id,
        lessonId: suggestedLesson.nextLessonId,
        title: suggestedLesson.nextLesson,
        courseTitle: suggestedLesson.title,
        instructor: suggestedLesson.instructor,
      } : null,
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطا در دریافت اطلاعات' }, { status: 500 });
  }
}