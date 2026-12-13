// src/app/api/teacher/quiz-results/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;

    if (!userId) return NextResponse.json({ error: 'کاربر یافت نشد' }, { status: 401 });

    // دریافت تمام نتایج، مرتب‌شده بر اساس تاریخ (قدیمی‌ترین اول)
    const allResults = await prisma.quizResult.findMany({
      where: {
        quiz: { lesson: { course: { teacherId: userId } } },
      },
      include: {
        user: { select: { id: true, name: true, family: true, nationalId: true } },
        quiz: {
          include: {
            lesson: {
              include: { course: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' }, // <-- قدیمی‌ترین اول
    });

    // گروه‌بندی بر اساس (userId + quizId) و انتخاب اولین پاسخ
    const firstResults = new Map();
    allResults.forEach(result => {
      const key = `${result.userId}_${result.quizId}`;
      if (!firstResults.has(key)) {
        firstResults.set(key, result);
      }
    });

    return NextResponse.json(Array.from(firstResults.values()));
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطا در دریافت نتایج' }, { status: 500 });
  }
}