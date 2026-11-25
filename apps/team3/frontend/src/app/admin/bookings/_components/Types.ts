export type BookingStatus = "UPCOMING" | "ONGOING" | "JUST_ENDED" | "CANCELLED";

export interface BookingAttendee {
  id:           string;
  hasConfirmed: boolean;
  user: {
    id:        string;
    name:      string;
    avatarUrl: string | null;
  };
}

export interface BookingDTO {
  id:          string;
  title:       string;
  description: string | null;
  status:      BookingStatus;
  startTime:   string;   
  endTime:     string;   
  organizer: {
    id:        string;
    name:      string;
    email:     string;
    avatarUrl: string | null;
  };
  room: {
    id:       string;
    name:     string;
    location: string | null;
    capacity: number;
  };
  attendees:  BookingAttendee[];
  createdAt:  string;
  updatedAt:  string;
}

export interface BookingsResponse {
  bookings: BookingDTO[];
  stats: {
    total:    number;
    today:    number;
    ongoing:  number;
    upcoming: number;
  };
  rooms: { id: string; name: string }[];
}

export interface BookingFilters {
  search?:  string;
  roomId?:  string;
  date?:    string;   
  status?:  BookingStatus;
}

export interface CreateBookingDTO {
  title:         string;
  description?:  string;
  roomId:        string;
  organizerName: string;
  startTime:     string;
  endTime:       string;
  attendeeCount?: number;
}