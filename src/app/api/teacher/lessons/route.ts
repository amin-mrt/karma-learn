// src/app/api/teacher/lessons/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';

// دریافت جلسات معلم
export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;

    const lessons = await prisma.lesson.findMany({
      where: {
        course: {
          teacherId: userId,
        },
      },
      include: {
        quizzes: true,
      },
    });

    return NextResponse.json(lessons);
  } catch (error) {
    return NextResponse.json({ error: 'خطا در دریافت جلسات' }, { status: 500 });
  }
}

// افزودن جلسه جدید
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, videoUrl, courseId, quizTime, duration, quizzes, resources, status } = body;

    // ۱. ساخت جلسه
    const newLesson = await prisma.lesson.create({
      data: {
        title,
        videoUrl,
        quizTime: Number(quizTime) || 0,
        duration: duration || null,
        resources: resources || [],
        status: status || 'draft', // <-- ذخیره وضعیت
        courseId,
      },
    });

    // ۲. ساخت سوالات (اگر وجود داشته باشند)
    if (quizzes && quizzes.length > 0) {
      for (const quiz of quizzes) {
        if (quiz.question) {
          await prisma.quiz.create({
            data: {
              question: quiz.question,
              options: quiz.options.filter((o: string) => o !== ''),
              correctIdx: quiz.correct || 0,
              time: Number(quiz.time) || 0, // زمان به ثانیه
              lessonId: newLesson.id,
            },
          });
        }
      }
    }

    return NextResponse.json(newLesson, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطا در ثبت جلسه' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, title, duration, quizTime, quizzes, resources } = body;

    // ۱. آپدیت اطلاعات اصلی (شامل resources)
    const updatedLesson = await prisma.lesson.update({
      where: { id },
      data: {
        title,
        duration,
        quizTime: Number(quizTime) || 0,
        resources: resources || [], // <-- ذخیره منابع
      },
    });

    // ۲. حذف و ایجاد مجدد سوالات (منطق قبلی)
    await prisma.quiz.deleteMany({ where: { lessonId: id } });
    if (quizzes && quizzes.length > 0) {
      for (const quiz of quizzes) {
        if (quiz.question) {
          await prisma.quiz.create({
            data: {
              question: quiz.question,
              options: quiz.options.filter((o: string) => o !== ''),
              correctIdx: quiz.correct || 0,
              time: Number(quiz.time) || 0,
              lessonId: id,
            },
          });
        }
      }
    }

    return NextResponse.json(updatedLesson);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطا در ویرایش جلسه' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'شناسه یافت نشد' }, { status: 400 });

    await prisma.lesson.delete({ where: { id } });
    return NextResponse.json({ message: 'جلسه حذف شد' });
  } catch (error) {
    return NextResponse.json({ error: 'خطا در حذف جلسه' }, { status: 500 });
  }
}