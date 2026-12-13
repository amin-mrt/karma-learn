// src/app/api/teacher/students/[nationalId]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ nationalId: string }> }
) {
  try {
    // ✅ باز کردن params با await (مخصوص Next.js 15+)
    const { nationalId } = await params;

    const student = await prisma.user.findUnique({
      where: { nationalId },
      include: {
        class: true, // کلاس دانش‌آموز
        attendances: {
          include: {
            lesson: {
              include: { course: true },
            },
          },
          orderBy: { date: 'desc' },
        },
        quizResults: {
          include: {
            quiz: {
              include: {
                lesson: {
                  include: { course: true },
                },
              },
            },
          },
        },
      },
    });

    if (!student) {
      return NextResponse.json({ error: 'دانش‌آموز یافت نشد' }, { status: 404 });
    }

    // محاسبه آمار
    const totalAttendances = student.attendances.length;
    const presentAttendances = student.attendances.filter(a => a.isPresent).length;
    const avgAttendance = totalAttendances > 0 
      ? Math.round((presentAttendances / totalAttendances) * 100) 
      : 0;
    
    const passedQuizzes = student.quizResults.filter(q => q.isCorrect).length;

    // گروه‌بندی حضور و غیاب بر اساس درس
    const coursesMap = new Map();

    student.attendances.forEach(att => {
      const courseTitle = att.lesson.course.title;
      const courseId = att.lesson.course.id;

      if (!coursesMap.has(courseId)) {
        coursesMap.set(courseId, {
          id: courseId,
          title: courseTitle,
          totalLessons: 0,
          watchedLessons: 0,
          lessons: [],
        });
      }

      const courseData = coursesMap.get(courseId);
      courseData.totalLessons += 1;
      if (att.isPresent) courseData.watchedLessons += 1;

      courseData.lessons.push({
        id: att.lesson.id,
        title: att.lesson.title,
        status: att.isPresent ? 'present' : 'absent',
        date: new Date(att.date).toLocaleDateString('fa-IR'),
      });
    });

    return NextResponse.json({
      id: student.id,
      name: `${student.name} ${student.family}`,
      nationalId: student.nationalId,
      className: student.class?.name || 'نامشخص',
      avatar: student.name.charAt(0),
      stats: {
        avgAttendance,
        passedQuizzes,
      },
      courses: Array.from(coursesMap.values()),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطا در دریافت اطلاعات' }, { status: 500 });
  }
}