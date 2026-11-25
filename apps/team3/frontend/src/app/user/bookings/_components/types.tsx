export type Room = {
  id: string;
  name: string;
  capacity: number;
  equipment: string[];

  available: boolean;
  startDate?: string;
  endDate?: string;
  is_active: boolean;
  current?: {
    startDate: string;
    endDate: string;
  } | null;

  nextAvailable?: string | null;
};

export type Booking = {
  id: string;
  title: string;
  startDate: string;
  endDate: string;

  room?: {
    id: string;
    name: string;
  };

  employee?: {
    id: string;
    name: string;
  };

  employees?: {
    id: string;
    name: string;
  }[];
};
