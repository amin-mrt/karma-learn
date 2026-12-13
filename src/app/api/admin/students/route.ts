// src/app/api/admin/students/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

// ۱. دریافت لیست دانش‌آموزان
export async function GET() {
  try {
    const students = await prisma.user.findMany({
      where: { role: Role.STUDENT },
      select: {
        id: true,
        nationalId: true,
        name: true,
        family: true,
        // دریافت کلاس دانش‌آموز
        class: {
          select: {
            name: true,
          },
        },
      },
    });

    // تبدیل داده‌ها
    const formattedStudents = students.map(student => ({
      id: student.id,
      nationalId: student.nationalId,
      name: student.name,
      family: student.family,
      className: student.class?.name || 'نامشخص',
    }));

    return NextResponse.json(formattedStudents);
  } catch (error) {
    return NextResponse.json({ error: 'خطا در دریافت لیست دانش‌آموزان' }, { status: 500 });
  }
}

// ۲. افزودن دانش‌آموز جدید (دستی)
// src/app/api/admin/students/route.ts
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nationalId, name, family, className } = body;

    // پیدا کردن ID کلاس بر اساس نام
    const classRecord = await prisma.class.findFirst({
      where: { name: className },
    });

    const hashedPassword = await bcrypt.hash(nationalId, 10);

    const newStudent = await prisma.user.create({
      data: {
        nationalId,
        name,
        family,
        password: hashedPassword,
        role: Role.STUDENT,
        classId: classRecord?.id || null, // اتصال به کلاس
      },
    });
    return NextResponse.json(newStudent, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'خطا در ثبت دانش‌آموز' }, { status: 500 });
  }
}

// ۳. حذف دانش‌آموز
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'شناسه یافت نشد' }, { status: 400 });

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ message: 'دانش‌آموز حذف شد' });
  } catch (error) {
    return NextResponse.json({ error: 'خطا در حذف دانش‌آموز (ممکن است در کلاسی ثبت‌نام شده باشد)' }, { status: 500 });
  }
}