import prisma from '@/lib/prisma';

export const getMyBookings = async (employeeId: string) => {
  return prisma.booking.findMany({
    where: {
      employee_id: employeeId,
    },
    include: {
      room: true,
    },
    orderBy: {
      startDate: 'desc',
    },
  });
};
