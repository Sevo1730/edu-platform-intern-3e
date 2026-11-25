'use client';

import { useEffect, useState } from 'react';
import { Booking, Room } from './types';
import { RoomGrid } from './RoomGrid';
import { BookRoomDialog } from './BookRoomDialog';
import { BookingList } from './BookingList';

export function RoomBookingPage() {
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [myUpcoming, setMyUpcoming] = useState<Booking[]>([]);
  const [myId, setMyId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);

  // const fetchTodayBookings = async () => {
  //   const res = await fetch('/api/bookings?type=today');
  //   const data = await res.json();
  //   setBookings(data);
  // };

  // const fetchMyUpcoming = async () => {
  //   const res = await fetch('/api/bookings?type=upcoming');
  //   const data = await res.json();
  //   setMyUpcoming(data);
  // };
  const fetchBookings = async () => {
    const [today, upcoming] = await Promise.all([
      fetch('/api/bookings?type=today').then((r) => r.json()),
      fetch('/api/bookings?type=upcoming').then((r) => r.json()),
    ]);

    setBookings(today);
    setMyUpcoming(upcoming);
  };
  const fetchRooms = async () => {
    const res = await fetch('/api/rooms');
    const data = await res.json();
    setRooms(data.rooms ?? data);
  };

  const fetchMe = async () => {
    const res = await fetch('/api/me');
    const data = await res.json();
    setMyId(data.employee?.id);
  };

  const refreshAll = async () => {
    await Promise.all([fetchRooms(), fetchBookings()]);
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([fetchMe(), fetchRooms(), fetchBookings()]);
      setLoading(false);
    };
    init();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="p-8 bg-[#0f172a] min-h-screen">
      <h1 className="text-2xl text-white font-bold mb-6">Room Booking</h1>

      <RoomGrid rooms={rooms} onBook={setSelectedRoom} />

      <div className="bg-slate-800 rounded-xl mt-10 p-6">
        <h2 className="text-xl text-white mb-4">Today's Bookings</h2>

        {bookings.length === 0 ? (
          <p className="text-slate-400 text-sm">No bookings</p>
        ) : (
          bookings.map((b) => (
            <BookingList
              key={b.id}
              booking={b}
              myId={myId}
              onCancel={refreshAll}
              onEdit={setEditingBooking}
            />
          ))
        )}
      </div>

      <div className="bg-slate-800 rounded-xl mt-6 p-6">
        <h2 className="text-xl text-white mb-4">Upcoming Bookings</h2>

        {myUpcoming.length === 0 ? (
          <p className="text-slate-400 text-sm">No upcoming bookings</p>
        ) : (
          myUpcoming.map((b) => (
            <BookingList
              key={b.id}
              booking={b}
              myId={myId}
              onCancel={refreshAll}
              onEdit={setEditingBooking}
            />
          ))
        )}
      </div>

      {selectedRoom && (
        <BookRoomDialog
          room={selectedRoom}
          open={true}
          onClose={() => setSelectedRoom(null)}
          onBooked={refreshAll}
        />
      )}

      {editingBooking && (
        <BookRoomDialog
          room={rooms.find((r) => r.id === editingBooking.room?.id)!}
          open={true}
          booking={editingBooking}
          onClose={() => setEditingBooking(null)}
          onBooked={refreshAll}
        />
      )}
    </div>
  );
}
