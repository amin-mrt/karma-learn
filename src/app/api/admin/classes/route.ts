// src/app/api/admin/classes/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const classes = await prisma.class.findMany({
      include: {
        _count: { select: { students: true, courses: true } } // تعداد دانش‌آموز و درس
      }
    });
    return NextResponse.json(classes);
  } catch (error) {
    return NextResponse.json({ error: 'خطا در دریافت لیست کلاس‌ها' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name } = body;
    const newClass = await prisma.class.create({ data: { name } });
    return NextResponse.json(newClass, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'خطا در ثبت کلاس' }, { status: 500 });
  }
}