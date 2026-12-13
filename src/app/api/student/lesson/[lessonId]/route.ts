// src/app/api/student/lesson/[lessonId]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers'; // <-- اضافه کنید

export async function GET(
  request: Request,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await params;
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;

    // ۱. دریافت اطلاعات جلسه
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        course: {
          include: {
            teacher: true,
          },
        },
        quizzes: true,
      },
    });

    if (!lesson) {
      return NextResponse.json({ error: 'جلسه یافت نشد' }, { status: 404 });
    }

    // ۲. بررسی اینکه آیا کاربر قبلاً این جلسه را دیده است یا نه
    let isPresent = false;
    if (userId) {
      const attendance = await prisma.attendance.findUnique({
        where: {
          userId_lessonId: { userId, lessonId },
        },
      });
      if (attendance && attendance.isPresent) {
        isPresent = true;
      }
    }

    return NextResponse.json({
      id: lesson.id,
      title: lesson.title,
      videoUrl: lesson.videoUrl,
      duration: lesson.duration,
      courseTitle: lesson.course.title,
      teacherName: lesson.course.teacher 
        ? `${lesson.course.teacher.name} ${lesson.course.teacher.family}` 
        : 'استاد',
      quizzes: lesson.quizzes,
      resources: lesson.resources || [],
      isPresent, // <-- وضعیت حضور را برگردان
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطا در دریافت اطلاعات' }, { status: 500 });
  }
}