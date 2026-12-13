import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');
    const lessonId = searchParams.get('lessonId');

    // ✅ بررسی وجود پارامترها
    if (!courseId) {
      return NextResponse.json({ error: 'شناسه درس ارسال نشده است' }, { status: 400 });
    }

    if (!lessonId) {
      return NextResponse.json({ error: 'برای این درس هیچ جلسه‌ای وجود ندارد' }, { status: 400 });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        class: {
          include: { students: true },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: 'درس یافت نشد' }, { status: 404 });
    }

    const attendances = await prisma.attendance.findMany({
      where: { lessonId },
    });

    const students = course.class.students.map(student => {
      const attendance = attendances.find(a => a.userId === student.id);
      return {
        id: student.id,
        name: `${student.name} ${student.family}`,
        nationalId: student.nationalId,
        avatar: student.name.charAt(0),
        isPresent: attendance?.isPresent || false,
        watchTime: attendance?.watchTime || 0,
      };
    });

    return NextResponse.json(students);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطا در دریافت اطلاعات' }, { status: 500 });
  }
}