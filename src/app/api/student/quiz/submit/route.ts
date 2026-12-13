// src/app/api/student/quiz/submit/route.ts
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
    const { quizId, answerIdx } = body;

    // دریافت اطلاعات کوییز برای بررسی صحت پاسخ
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
    });

    if (!quiz) {
      return NextResponse.json({ error: 'کوییز یافت نشد' }, { status: 404 });
    }

    const isCorrect = quiz.correctIdx === Number(answerIdx);

    // ✅ همیشه یک رکورد جدید ایجاد کن (نه آپدیت)
    const newResult = await prisma.quizResult.create({
      data: {
        userId,
        quizId,
        isCorrect,
        createdAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, isCorrect, resultId: newResult.id });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطا در ثبت پاسخ' }, { status: 500 });
  }
}