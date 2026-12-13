// src/app/api/teacher/dashboard/route.ts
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

    // ۱. پیدا کردن معلم و دروس او
    const teacher = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        courses: {
          include: {
            class: true, // برای گرفتن نام کلاس
            lessons: {
              include: { quizzes: true },
              orderBy: { id: 'desc' }
            }
          }
        },
      }
    });

    if (!teacher) {
      return NextResponse.json({ error: 'معلم یافت نشد' }, { status: 404 });
    }

    // ۲. پیدا کردن دانش‌آموزان یکتا (بدون تکرار)
    // ۱. گرفتن شناسه کلاس‌هایی که معلم در آن‌ها درس دارد
    const classIds = teacher.courses.map(c => c.classId);

    // ۲. گرفتن دانش‌آموزان این کلاس‌ها (با حذف تکراری‌ها)
    const uniqueStudents = await prisma.user.findMany({
      where: {
        role: 'STUDENT',
        classId: { in: classIds },
      },
      select: { id: true }, // فقط ID را می‌خواهیم
    });

    const uniqueStudentsCount = uniqueStudents.length;


    // ۳. فرمت کردن داده‌ها برای فرانت‌اند
    const classesWithCounts = await prisma.class.findMany({
      where: { id: { in: classIds } },
      include: {
        _count: {
          select: { students: true }
        }
      }
    });

    // یک مپ (Map) از classId به تعداد دانش‌آموزان میسازیم
    const classStudentCountMap = new Map(
      classesWithCounts.map(c => [c.id, c._count.students])
    );

    const courses = teacher.courses.map(course => ({
      id: course.id,
      title: course.title,
      grade: course.class?.name || 'نامشخص',
      students: classStudentCountMap.get(course.classId) || 0, // <-- تعداد دانش‌آموزان کلاس
      color: 'from-blue-500 to-indigo-500',
    }));

    const videos = teacher.courses.flatMap(course =>
      course.lessons.map(lesson => ({
        id: lesson.id,
        title: lesson.title,
        course: course.title,
        date: new Date().toLocaleDateString('fa-IR'),
        duration: lesson.duration || 'نامشخص',
        status: 'published',
        url: lesson.videoUrl,
        quizTime: lesson.quizTime,
        quizzes: lesson.quizzes,
        resources: lesson.resources, // <-- اضافه شد
      }))
    );

    // ۴. برگرداندن پاسخ
    return NextResponse.json({
      courses,
      videos,
      totalStudents: uniqueStudentsCount, // <-- تعداد دانش‌آموزان یکتا
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطا در دریافت اطلاعات' }, { status: 500 });
  }


}