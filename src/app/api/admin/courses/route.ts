// src/app/api/admin/courses/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const courses = await prisma.course.findMany({
      include: { class: true, teacher: true }, // دریافت اطلاعات کلاس و معلم
    });
    return NextResponse.json(courses);
  } catch (error) {
    return NextResponse.json({ error: 'خطا در دریافت دروس' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, classId, teacherId } = body;
    
    const newCourse = await prisma.course.create({
      data: {
        title,
        classId,
        teacherId: teacherId || null,
      },
    });
    return NextResponse.json(newCourse, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'خطا در ثبت درس' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, teacherId } = body;
    const updatedCourse = await prisma.course.update({
      where: { id },
      data: { teacherId },
    });
    return NextResponse.json(updatedCourse);
  } catch (error) {
    return NextResponse.json({ error: 'خطا در تخصیص معلم' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'شناسه درس یافت نشد' }, { status: 400 });
    
    await prisma.course.delete({ where: { id } });
    return NextResponse.json({ message: 'درس حذف شد' });
  } catch (error) {
    return NextResponse.json({ error: 'خطا در حذف درس' }, { status: 500 });
  }
}