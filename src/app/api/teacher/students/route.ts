// src/app/api/teacher/students/route.ts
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

    // ۱. پیدا کردن کلاس‌هایی که معلم در آن‌ها درس دارد
    const teacherCourses = await prisma.course.findMany({
      where: { teacherId: userId },
      select: { classId: true, title: true },
    });

    const classIds = teacherCourses.map(c => c.classId);

    // ۲. دریافت دانش‌آموزان این کلاس‌ها
    const students = await prisma.user.findMany({
      where: {
        role: 'STUDENT',
        classId: { in: classIds },
      },
      include: {
        class: true, // نام کلاس
      },
    });

    // ۳. فرمت کردن داده‌ها
    const formattedStudents = students.map(student => ({
      id: student.id,
      name: student.name,
      family: student.family,
      nationalId: student.nationalId,
      className: student.class?.name || 'نامشخص',
      // دروس ثبت‌نامی: تمام دروسی که معلم در کلاس این دانش‌آموز دارد
      courses: teacherCourses.filter(c => c.classId === student.classId).map(c => c.title),
      avatar: student.name.charAt(0), // اولین حرف نام به عنوان آواتار
    }));

    return NextResponse.json(formattedStudents);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطا در دریافت لیست دانش‌آموزان' }, { status: 500 });
  }
}