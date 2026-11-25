export type Room = {
  id: string;
  name: string;
  floor: string;
  capacity: number;
  equipment: string[];
  is_active: boolean;
  bookingsToday: number;
};

export type RoomStats = {
  totalRooms: number;
  activeRooms: number;
  maintenanceRooms: number;
  avgCapacity: number;
};

export type NewRoomForm = {
  name: string;
  capacity: string;
  equipment: string;
};

export type RoomFilterStatus = 'ALL' | 'ACTIVE' | 'INACTIVE';
