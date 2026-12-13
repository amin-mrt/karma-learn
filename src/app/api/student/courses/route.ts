import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;

    if (!userId) return NextResponse.json({ error: 'کاربر یافت نشد' }, { status: 401 });

    const student = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        class: {
          include: {
            courses: {
              include: {
                teacher: true,
                lessons: true,
              },
            },
          },
        },
        attendances: {
          where: { isPresent: true },
        },
      },
    });

    if (!student) return NextResponse.json({ error: 'دانش‌آموز یافت نشد' }, { status: 404 });

    const courses = student.class?.courses.map(course => {
      const totalLessons = course.lessons.length;
      const watchedLessonIds = student.attendances
        .filter(att => course.lessons.some(l => l.id === att.lessonId))
        .map(att => att.lessonId);
      const completedLessons = watchedLessonIds.length;
      const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

      return {
        id: course.id,
        title: course.title,
        instructor: `${course.teacher?.name || 'استاد'} ${course.teacher?.family || ''}`,
        progress,
        totalLessons,
        completedLessons,
      };
    }) || [];

    return NextResponse.json(courses);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطا در دریافت اطلاعات' }, { status: 500 });
  }
}