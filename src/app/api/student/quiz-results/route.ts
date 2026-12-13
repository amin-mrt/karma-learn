// src/app/api/student/quiz-results/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;

    if (!userId) return NextResponse.json({ error: 'کاربر یافت نشد' }, { status: 401 });

    const allResults = await prisma.quizResult.findMany({
      where: { userId },
      include: {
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

    // گروه‌بندی بر اساس quizId و انتخاب اولین پاسخ
    const firstResults = new Map();
    allResults.forEach(result => {
      if (!firstResults.has(result.quizId)) {
        firstResults.set(result.quizId, result);
      }
    });

    return NextResponse.json(Array.from(firstResults.values()));
  } catch (error) {
    return NextResponse.json({ error: 'خطا در دریافت نتایج' }, { status: 500 });
  }
}