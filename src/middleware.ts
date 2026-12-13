// src/middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const userRole = request.cookies.get('userRole')?.value;
  const { pathname } = request.nextUrl;

  // ۱. اگر کاربر لاگین نکرده و می‌خواهد وارد پنلی شود -> برود به صفحه لاگین
  if (!userRole) {
    if (pathname.startsWith('/admin') || pathname.startsWith('/teacher') || pathname.startsWith('/dashboard')) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    return NextResponse.next();
  }

  // ۲. تعیین مسیر اختصاصی هر نقش برای بازگشت در صورت دسترسی غیرمجاز
  let homePath = '/';
  if (userRole === 'ADMIN') homePath = '/admin';
  else if (userRole === 'TEACHER') homePath = '/teacher';
  else if (userRole === 'STUDENT') homePath = '/dashboard';

  // ۳. اگر نقش با مسیر همخوانی نداشت -> برگرد به پنل خودش
  if (pathname.startsWith('/admin') && userRole !== 'ADMIN') {
    return NextResponse.redirect(new URL(homePath, request.url));
  }
  if (pathname.startsWith('/teacher') && userRole !== 'TEACHER') {
    return NextResponse.redirect(new URL(homePath, request.url));
  }
  if (pathname.startsWith('/dashboard') && userRole !== 'STUDENT') {
    return NextResponse.redirect(new URL(homePath, request.url));
  }

  // ۴. اگر همه‌چیز درست بود، اجازه عبور بده
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/teacher/:path*', '/dashboard/:path*'],
};