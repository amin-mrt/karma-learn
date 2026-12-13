import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;

    if (!userId) return NextResponse.json({ error: 'کاربر یافت نشد' }, { status: 401 });

    // ۱. دریافت اطلاعات درس
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        teacher: true,
        lessons: {
          orderBy: { id: 'asc' }, // ترتیب جلسات (می‌توانید بر اساس شماره جلسه مرتب کنید)
        },
      },
    });

    if (!course) return NextResponse.json({ error: 'درس یافت نشد' }, { status: 404 });

    // ۲. دریافت حضورهای دانش‌آموز در این درس
    const attendances = await prisma.attendance.findMany({
      where: {
        userId,
        lessonId: { in: course.lessons.map(l => l.id) },
        isPresent: true,
      },
    });

    const watchedLessonIds = attendances.map(a => a.lessonId);

    // ۳. فرمت کردن جلسات
    const lessons = course.lessons.map(lesson => ({
      id: lesson.id,
      title: lesson.title,
      duration: lesson.duration || 'نامشخص',
      quizTime: lesson.quizTime,
      isWatched: watchedLessonIds.includes(lesson.id),
    }));

    return NextResponse.json({
      id: course.id,
      title: course.title,
      instructor: course.teacher 
        ? `${course.teacher.name} ${course.teacher.family}` 
        : 'استاد',
      lessons,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطا در دریافت اطلاعات' }, { status: 500 });
  }
}