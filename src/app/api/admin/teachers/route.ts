// src/app/api/admin/teachers/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'شناسه یافت نشد' }, { status: 400 });

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ message: 'معلم حذف شد' });
  } catch (error) {
    return NextResponse.json({ error: 'خطا در حذف معلم (ممکن است درسی به او تخصیص یافته باشد)' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const teachers = await prisma.user.findMany({
      where: { role: Role.TEACHER },
      select: { id: true, nationalId: true, name: true, family: true },
    });
    return NextResponse.json(teachers);
  } catch (error) {
    return NextResponse.json({ error: 'خطا در دریافت لیست معلمان' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nationalId, name, family } = body;
    const hashedPassword = await bcrypt.hash(nationalId, 10); // پسورد پیش‌فرض کد ملی

    const newTeacher = await prisma.user.create({
      data: { nationalId, name, family, password: hashedPassword, role: Role.TEACHER },
    });
    return NextResponse.json(newTeacher, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'خطا در ثبت معلم (ممکن است کد ملی تکراری باشد)' }, { status: 500 });
  }
}

// ۴. ویرایش دبیر
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, name, family, nationalId } = body;

    const updatedTeacher = await prisma.user.update({
      where: { id },
      data: { name, family, nationalId },
    });

    return NextResponse.json(updatedTeacher);
  } catch (error) {
    return NextResponse.json({ error: 'خطا در ویرایش دبیر (ممکن است کد ملی تکراری باشد)' }, { status: 500 });
  }
}