'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Calendar,
  Clock,
  DoorOpen,
  User,
  Users,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import StatCard from './_components/StatCard';

type BookingType = {
  id: string;
  title: string;
  description?: string | null;
  startDate: string;
  endDate: string;
  room_id: string;
  employee_id: string;
  company_id: string;
  status?: string;
  room?: {
    id: string;
    name: string;
    capacity?: number;
  };
  employee?: {
    id: string;
    name?: string | null;
    email?: string | null;
    clerkId?: string;
  };
};

type StatsType = {
  rooms: number;
  users: number;
  bookings: number;
  meetings: number;
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<StatsType>({
    rooms: 0,
    users: 0,
    bookings: 0,
    meetings: 0,
  });

  const [bookings, setBookings] = useState<BookingType[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [selectedMeeting, setSelectedMeeting] = useState<BookingType | null>(
    null,
  );
  const [updatingMeetingId, setUpdatingMeetingId] = useState<string | null>(
    null,
  );

  const router = useRouter();

  useEffect(() => {
    const init = async () => {
      try {
        const meRes = await fetch('/api/me');
        const meData = await meRes.json();

        if (!meRes.ok || !meData.employee || meData.employee.role !== 'admin') {
          router.push('/');
          return;
        }

        setCurrentUserId(String(meData.employee.id));

        const bookingsRes = await fetch('/api/bookings');
        if (!bookingsRes.ok) {
          throw new Error('Failed to fetch bookings');
        }

        const bookingsData: BookingType[] = await bookingsRes.json();
        const safeBookings = Array.isArray(bookingsData) ? bookingsData : [];

        setBookings(safeBookings);

        const uniqueRooms = new Set(
          safeBookings.map((booking) => booking.room?.id).filter(Boolean),
        );

        const today = new Date();
        const isToday = (dateString: string) => {
          const date = new Date(dateString);
          return (
            date.getFullYear() === today.getFullYear() &&
            date.getMonth() === today.getMonth() &&
            date.getDate() === today.getDate()
          );
        };

        const todayBookings = safeBookings.filter((booking) =>
          isToday(booking.startDate),
        );

        setStats({
          rooms: uniqueRooms.size,
          users: meData.totalUsers || 0,
          bookings: todayBookings.length,
          meetings: todayBookings.length,
        });
      } catch (error) {
        console.error('Dashboard error:', error);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [router]);

  const formatTimeRange = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const format = (date: Date) =>
      date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

    return `${format(start)} - ${format(end)}`;
  };

  const formatFullDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString([], {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const today = new Date();

  const allMeetingsToday = useMemo(() => {
    return bookings.filter((booking) => {
      const date = new Date(booking.startDate);
      return (
        date.getFullYear() === today.getFullYear() &&
        date.getMonth() === today.getMonth() &&
        date.getDate() === today.getDate()
      );
    });
  }, [bookings]);

  const myMeetingsToday = useMemo(() => {
    return bookings.filter((booking) => {
      const date = new Date(booking.startDate);

      const sameDay =
        date.getFullYear() === today.getFullYear() &&
        date.getMonth() === today.getMonth() &&
        date.getDate() === today.getDate();

      const bookingEmployeeId = String(
        booking.employee_id || booking.employee?.id || '',
      );

      const meId = String(currentUserId || '');

      return sameDay && bookingEmployeeId === meId;
    });
  }, [bookings, currentUserId]);

  const handleMeetingClick = (meeting: BookingType) => {
    setSelectedMeeting(meeting);
  };

  const handleCloseDialog = () => {
    if (updatingMeetingId) return;
    setSelectedMeeting(null);
  };

  const handleUpdateStatus = async (
    bookingId: string,
    newStatus: 'accepted' | 'declined',
  ) => {
    try {
      setUpdatingMeetingId(bookingId);

      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to update meeting status');
      }

      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: newStatus }
            : booking,
        ),
      );

      setSelectedMeeting((prev) =>
        prev && prev.id === bookingId ? { ...prev, status: newStatus } : prev,
      );

      setSelectedMeeting(null);
    } catch (error) {
      console.error('Failed to update meeting status:', error);
      alert('Meeting status update failed');
    } finally {
      setUpdatingMeetingId(null);
    }
  };

  if (loading) {
    return <p className="text-white text-base sm:text-lg">Loading...</p>;
  }

  return (
    <>
      <div className="px-3 sm:px-4 lg:px-0">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl sm:text-4xl text-white">
            Dashboard Overview
          </h1>
          <p className="text-base sm:text-lg text-white/60">
            Company-wide statistics and real-time activity monitoring
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 p-0 sm:p-3 mt-6">
          <StatCard
            title="Total rooms"
            value={stats.rooms}
            icon={<DoorOpen size={36} color="#0040ff" />}
          />
          <StatCard
            title="Company Users"
            value={stats.users}
            icon={<Users size={36} color="#37ff00" />}
          />
          <StatCard
            title="Active Bookings"
            value={stats.bookings}
            icon={<Calendar size={36} color="#bb00ff" />}
          />
          <StatCard
            title="Meetings Today"
            value={stats.meetings}
            icon={<Clock size={36} color="#ff7b00" />}
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 p-0 sm:p-6 mt-6">
          <div className="bg-white/10 rounded-2xl p-5 sm:p-8 lg:p-10 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 text-white">
              <div className="flex gap-2 items-center">
                <Activity className="shrink-0" />
                <p className="font-semibold text-base sm:text-lg">
                  All Meetings Today
                </p>
              </div>

              <button
                onClick={() => router.push('/admin/bookings')}
                className="text-sm px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition self-start sm:self-auto"
              >
                View more
              </button>
            </div>

            {allMeetingsToday.length === 0 ? (
              <div className="text-center text-white/60 py-10">
                <p>No meetings today</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {allMeetingsToday.map((meeting) => (
                  <div
                    key={meeting.id}
                    className="bg-white/5 hover:bg-white/10 transition rounded-lg p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-white font-semibold break-words">
                        {meeting.title || 'Untitled Meeting'}
                      </p>
                      <p className="text-white/60 text-sm break-words">
                        {formatTimeRange(meeting.startDate, meeting.endDate)} •{' '}
                        {meeting.room?.name || 'Unknown room'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white/10 rounded-2xl p-5 sm:p-8 lg:p-10 flex flex-col gap-4">
            <div className="flex gap-2 items-center text-white">
              <User className="shrink-0" />
              <p className="font-semibold text-base sm:text-lg">
                My Meetings Today
              </p>
            </div>

            {myMeetingsToday.length === 0 ? (
              <div className="text-center text-white/60 py-10">
                <p>No meetings today</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {myMeetingsToday.map((meeting) => {
                  const meetingStatus = meeting.status || 'pending';
                  const isPending = meetingStatus === 'pending';

                  return (
                    <div
                      key={meeting.id}
                      onClick={() => handleMeetingClick(meeting)}
                      className={`bg-white/5 rounded-lg p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 transition ${
                        isPending
                          ? 'cursor-pointer hover:bg-white/10'
                          : 'cursor-pointer hover:bg-white/10'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-white font-semibold break-words">
                          {meeting.title || 'Untitled Meeting'}
                        </p>
                        <p className="text-white/60 text-sm break-words">
                          {formatTimeRange(meeting.startDate, meeting.endDate)}{' '}
                          • {meeting.room?.name || 'Unknown room'}
                        </p>
                      </div>

                      <div
                        className={`text-xs px-3 py-1 rounded-full capitalize self-start sm:self-auto ${
                          meetingStatus === 'pending'
                            ? 'text-white font-bold'
                            : meetingStatus === 'accepted'
                              ? 'text-green-500 font-bold'
                              : meetingStatus === 'declined'
                                ? 'text-red-500 font-bold'
                                : 'bg-black text-white'
                        }`}
                      >
                        {meetingStatus}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedMeeting && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-zinc-900 border border-white/10 shadow-2xl">
            <div className="flex items-start justify-between gap-4 p-4 sm:p-6 border-b border-white/10">
              <div className="min-w-0">
                <p className="text-white text-xl sm:text-2xl font-semibold break-words">
                  {selectedMeeting.title || 'Untitled Meeting'}
                </p>
                <p className="text-white/50 text-sm mt-2">
                  Review meeting details and update your response
                </p>
              </div>

              <button
                onClick={handleCloseDialog}
                disabled={!!updatingMeetingId}
                className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 disabled:opacity-50 shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-4 sm:p-6 flex flex-col gap-4 sm:gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/50 text-sm">Status</p>
                  <p
                    className={`mt-2 inline-flex text-xs px-3 py-1 rounded-full capitalize ${
                      (selectedMeeting.status || 'pending') === 'pending'
                        ? 'text-white font-semibold'
                        : (selectedMeeting.status || 'pending') === 'accepted'
                          ? 'text-green-500 font-semibold'
                          : (selectedMeeting.status || 'pending') === 'declined'
                            ? 'text-red-500 font-semibold'
                            : 'bg-black text-white'
                    }`}
                  >
                    {selectedMeeting.status || 'pending'}
                  </p>
                </div>

                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/50 text-sm">Room</p>
                  <p className="mt-2 text-white break-words">
                    {selectedMeeting.room?.name || 'Unknown room'}
                  </p>
                </div>

                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/50 text-sm">Start</p>
                  <p className="mt-2 text-white break-words">
                    {formatFullDateTime(selectedMeeting.startDate)}
                  </p>
                </div>

                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/50 text-sm">End</p>
                  <p className="mt-2 text-white break-words">
                    {formatFullDateTime(selectedMeeting.endDate)}
                  </p>
                </div>
              </div>

              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-white/50 text-sm">Time Range</p>
                <p className="mt-2 text-white break-words">
                  {formatTimeRange(
                    selectedMeeting.startDate,
                    selectedMeeting.endDate,
                  )}
                </p>
              </div>

              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-white/50 text-sm">Description</p>
                <p className="mt-2 text-white whitespace-pre-wrap break-words">
                  {selectedMeeting.description?.trim() || 'No description'}
                </p>
              </div>

              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-white/50 text-sm">Organizer</p>
                <p className="mt-2 text-white break-words">
                  {selectedMeeting.employee?.name ||
                    selectedMeeting.employee?.email ||
                    'Unknown'}
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-6 border-t border-white/10 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
              <button
                onClick={handleCloseDialog}
                disabled={!!updatingMeetingId}
                className="w-full sm:w-auto px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 disabled:opacity-50"
              >
                Close
              </button>

              {(selectedMeeting.status || 'pending') !== 'declined' && (
                <button
                  onClick={() =>
                    handleUpdateStatus(selectedMeeting.id, 'declined')
                  }
                  disabled={updatingMeetingId === selectedMeeting.id}
                  className="w-full sm:w-auto px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                >
                  {updatingMeetingId === selectedMeeting.id
                    ? 'Updating...'
                    : 'Decline'}
                </button>
              )}

              {(selectedMeeting.status || 'pending') !== 'accepted' && (
                <button
                  onClick={() =>
                    handleUpdateStatus(selectedMeeting.id, 'accepted')
                  }
                  disabled={updatingMeetingId === selectedMeeting.id}
                  className="w-full sm:w-auto px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 disabled:opacity-50"
                >
                  {updatingMeetingId === selectedMeeting.id
                    ? 'Updating...'
                    : 'Accept'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
