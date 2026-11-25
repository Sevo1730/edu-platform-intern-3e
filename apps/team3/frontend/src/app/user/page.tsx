'use client';

import { useEffect, useState } from 'react';
import { Calendar, MapPin, Sparkles, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

type StatsType = {
  rooms: number;
  meetings: number;
  summaries: number;
};

type MeetingType = {
  id: string;
  title: string;
  time: string;
  room: string;
  organizer: string;
  status: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  notificationId?: string | null;
};

type RoomType = {
  id: string;
  name: string;
  capacity: number;
  equipment?: string[] | null;
  is_active: boolean;
  bookingsToday: number;
};

export default function UserDashboardPage() {
  const [stats, setStats] = useState<StatsType>({
    rooms: 0,
    meetings: 0,
    summaries: 0,
  });

  const [meetings, setMeetings] = useState<MeetingType[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMeeting, setSelectedMeeting] = useState<MeetingType | null>(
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

        if (!meRes.ok || !meData.employee) {
          router.push('/');
          return;
        }

        if (meData.employee.role === 'admin') {
          router.push('/admin');
          return;
        }

        const [roomsRes, bookingsRes] = await Promise.all([
          fetch('/api/rooms'),
          fetch('/api/bookings'),
        ]);

        if (!roomsRes.ok || !bookingsRes.ok) {
          throw new Error('Failed to fetch dashboard data');
        }

        const roomsJson = await roomsRes.json();
        const bookingsJson = await bookingsRes.json();

        const companyRooms: RoomType[] = Array.isArray(roomsJson)
          ? roomsJson
          : roomsJson?.rooms || [];

        const bookings = Array.isArray(bookingsJson) ? bookingsJson : [];

        const availableRooms = companyRooms.filter(
          (room) => room?.is_active !== false,
        ).length;

        const today = new Date();
        const todayStart = new Date(today);
        todayStart.setHours(0, 0, 0, 0);

        const todayEnd = new Date(today);
        todayEnd.setHours(23, 59, 59, 999);

        const todayMeetings = bookings.filter((booking: any) => {
          const start = new Date(booking.startDate);
          return start >= todayStart && start <= todayEnd;
        });

        setStats({
          rooms: availableRooms,
          meetings: todayMeetings.length,
          summaries: 0,
        });

        setMeetings(
          todayMeetings.map((booking: any) => ({
            id: String(booking.id),
            title: booking.title || 'Untitled Meeting',
            time: `${new Date(booking.startDate).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })} - ${new Date(booking.endDate).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}`,
            room: booking.room?.name || 'Unknown Room',
            organizer:
              booking.employee?.name || booking.employee?.email || 'Unknown',
            status: booking.status || 'pending',
            startDate: booking.startDate,
            endDate: booking.endDate,
            description: booking.description || '',
            notificationId: booking.notificationId || null,
          })),
        );
      } catch (err) {
        console.error('User dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [router]);

  const handleMeetingClick = (meeting: MeetingType) => {
    setSelectedMeeting(meeting);
  };

  const handleCloseDialog = () => {
    if (updatingMeetingId) return;
    setSelectedMeeting(null);
  };

  const handleUpdateStatus = async (
    meetingId: string,
    newStatus: 'accepted' | 'declined',
  ) => {
    try {
      const meeting = meetings.find((m) => m.id === meetingId);

      if (!meeting?.notificationId) {
        alert('Notification not found for this meeting');
        return;
      }

      setUpdatingMeetingId(meetingId);

      const action = newStatus === 'accepted' ? 'accept' : 'decline';

      const res = await fetch(`/api/notifs/${meeting.notificationId}/respond`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to update meeting status');
      }

      setMeetings((prev) =>
        prev.map((m) => (m.id === meetingId ? { ...m, status: newStatus } : m)),
      );

      setSelectedMeeting((prev) =>
        prev && prev.id === meetingId ? { ...prev, status: newStatus } : prev,
      );
    } catch (error) {
      console.error('Failed to update meeting status:', error);
      alert('Meeting status update failed');
    } finally {
      setUpdatingMeetingId(null);
    }
  };

  const formatFullDateTime = (dateString?: string) => {
    if (!dateString) return 'Unknown';
    return new Date(dateString).toLocaleString([], {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="text-white text-base sm:text-lg animate-pulse">
        Loading dashboard...
      </div>
    );
  }

  return (
    <>
      <div className="px-3 sm:px-4 lg:px-0">
        <div>
          <h1 className="text-3xl sm:text-4xl text-white">Dashboard</h1>
          <p className="mt-2 sm:mt-3 text-base sm:text-lg text-white/60">
            Welcome to the user dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 p-0 sm:p-3 mt-6">
          <StatCard
            title="Available rooms"
            value={stats.rooms}
            icon={<MapPin size={36} color="#00ff11" />}
          />
          <StatCard
            title="Meetings Today"
            value={stats.meetings}
            icon={<Calendar size={36} color="#009dff" />}
          />
          <StatCard
            title="AI Summaries"
            value={stats.summaries}
            icon={<Sparkles size={36} color="#ae00ff" />}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 p-0 sm:p-6 mt-6">
          <div className="bg-white/10 rounded-2xl p-5 sm:p-8 lg:p-10 flex flex-col gap-4">
            <div className="flex justify-between text-white">
              <p className="font-semibold text-base sm:text-lg">
                Upcoming Meetings
              </p>
            </div>

            {meetings.length === 0 ? (
              <div className="text-center text-white/60 py-10">
                <p>No meetings today</p>
                <p className="text-sm mt-2">
                  You&apos;re all free 🎉 maybe take a break?
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {meetings.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => handleMeetingClick(m)}
                    className="bg-white/5 hover:bg-white/10 transition rounded-lg p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-white font-semibold break-words">
                        {m.title}
                      </p>
                      <p className="text-white/60 text-sm break-words">
                        {m.time} • {m.room}
                      </p>
                      <p className="text-white/40 text-xs mt-1 break-words">
                        Organized by {m.organizer}
                      </p>
                    </div>

                    <div
                      className={`self-start sm:self-auto text-xs px-3 py-1 rounded-full capitalize ${
                        m.status === 'pending'
                          ? 'bg-white text-black'
                          : m.status === 'accepted'
                            ? 'bg-green-500 text-white'
                            : m.status === 'declined'
                              ? 'bg-red-500 text-white'
                              : 'bg-black text-white'
                      }`}
                    >
                      {m.status}
                    </div>
                  </div>
                ))}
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
                <p className="text-white/50 text-sm mt-2">Meeting details</p>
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
                        ? 'bg-yellow-300 text-black'
                        : (selectedMeeting.status || 'pending') === 'accepted'
                          ? 'bg-green-500 text-white'
                          : (selectedMeeting.status || 'pending') === 'declined'
                            ? 'bg-red-500 text-white'
                            : 'bg-black text-white'
                    }`}
                  >
                    {selectedMeeting.status || 'pending'}
                  </p>
                </div>

                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/50 text-sm">Room</p>
                  <p className="mt-2 text-white break-words">
                    {selectedMeeting.room || 'Unknown room'}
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
                  {selectedMeeting.time}
                </p>
              </div>

              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-white/50 text-sm">Organizer</p>
                <p className="mt-2 text-white break-words">
                  {selectedMeeting.organizer || 'Unknown'}
                </p>
              </div>

              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-white/50 text-sm">Description</p>
                <p className="mt-2 text-white whitespace-pre-wrap break-words">
                  {selectedMeeting.description?.trim() || 'No description'}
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

              {selectedMeeting.notificationId &&
                (selectedMeeting.status || 'pending') !== 'declined' && (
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

              {selectedMeeting.notificationId &&
                (selectedMeeting.status || 'pending') !== 'accepted' && (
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

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white/10 rounded-2xl p-5 sm:p-6 lg:p-8 flex justify-between items-center gap-4 min-w-0">
      <div className="min-w-0">
        <p className="text-white/60 text-sm sm:text-base break-words">
          {title}
        </p>
        <p className="text-3xl sm:text-4xl font-bold text-white">{value}</p>
      </div>
      <div className="shrink-0 bg-white/5 p-3 sm:p-4 rounded-lg">{icon}</div>
    </div>
  );
}
