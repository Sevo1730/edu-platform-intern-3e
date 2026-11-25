// import { auth } from '@clerk/nextjs/server';
// import prisma from '@/lib/prisma';
// import { NextResponse } from 'next/server';

// export async function GET() {
//   const { userId } = await auth();

//   if (!userId) {
//     return NextResponse.json({ employee: null });
//   }

//   const employee = await prisma.employee.findUnique({
//     where: { clerkId: userId },
//   });

//   if (!employee) {
//     return NextResponse.json({ employee: null });
//   }

//   const totalUsers = await prisma.employee.count({
//     where: {
//       company_id: employee.company_id,
//     },
//   });

//   return NextResponse.json({
//     employee,
//     totalUsers,
//   });
// }
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({
      employee: null,
      messsage: 'employee id crrupted or not found',
    });
  }

  const employee = await prisma.employee.findUnique({
    where: { clerkId: userId },
  });

  if (!employee) {
    return NextResponse.json({ employee: null, message: 'sbcheck failed' });
  }

  const totalUsers = await prisma.employee.count({
    where: {
      company_id: employee.company_id,
    },
  });

  return NextResponse.json({
    employee,
    totalUsers,
  });
}
