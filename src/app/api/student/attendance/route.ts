// src/app/api/student/attendance/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;

    if (!userId) {
      return NextResponse.json({ error: 'کاربر یافت نشد' }, { status: 401 });
    }

    const body = await request.json();
    const { lessonId, watchTime } = body;

    // بررسی تکراری نبودن
    const existing = await prisma.attendance.findUnique({
      where: {
        userId_lessonId: { userId, lessonId },
      },
    });

    if (existing) {
      // آپدیت اگر قبلاً ثبت شده
      await prisma.attendance.update({
        where: { id: existing.id },
        data: { isPresent: true, watchTime },
      });
    } else {
      // ایجاد رکورد جدید
      await prisma.attendance.create({
        data: {
          userId,
          lessonId,
          isPresent: true,
          watchTime,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطا در ثبت حضور' }, { status: 500 });
  }
}