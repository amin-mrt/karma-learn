// src/app/api/admin/students/bulk/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const studentsData = body.students;

    if (!Array.isArray(studentsData) || studentsData.length === 0) {
      return NextResponse.json({ error: 'داده‌ای برای ثبت وجود ندارد' }, { status: 400 });
    }

    const createdStudents = [];
    const errors = [];
    const createdClasses = new Set<string>(); // برای جلوگیری از ساخت تکراری کلاس‌ها در همان لحظه

    for (const student of studentsData) {
      const { nationalId, name, family, className } = student;

      // ۱. بررسی تکراری نبودن دانش‌آموز
      const existingStudent = await prisma.user.findUnique({ where: { nationalId: String(nationalId) } });
      if (existingStudent) {
        errors.push({ nationalId, message: 'کد ملی تکراری' });
        continue;
      }

      // ۲. پیدا کردن یا ساختن کلاس
      let classId = null;
      if (className && className.trim() !== '') {
        // جستجوی کلاس بر اساس نام
        let classRecord = await prisma.class.findFirst({
          where: { name: className.trim() },
        });

        // اگر کلاس وجود نداشت، آن را بساز
        if (!classRecord) {
          classRecord = await prisma.class.create({
            data: { name: className.trim() },
          });
        }
        classId = classRecord.id;
      }

      // ۳. هش کردن پسورد و ساخت دانش‌آموز
      const hashedPassword = await bcrypt.hash(String(nationalId), 10);

      try {
        const newStudent = await prisma.user.create({
          data: {
            nationalId: String(nationalId),
            name,
            family,
            password: hashedPassword,
            role: Role.STUDENT,
            classId: classId, // اتصال به کلاس
          },
        });
        createdStudents.push(newStudent);
      } catch (err) {
        errors.push({ nationalId, message: 'خطا در ثبت' });
      }
    }

    return NextResponse.json({ 
      success: true, 
      count: createdStudents.length,
      errors 
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطا در پردازش گروهی' }, { status: 500 });
  }
}