
export enum RoomType {
  SINGLE = 'Single',
  DOUBLE = 'Double',
  STANDARD = 'Standard',
  DELUXE = 'Deluxe',
  SUPER_DELUXE = 'Super Deluxe',
  SUPER_DUPER = 'Super Duper'
}

export enum Duration {
  HRS_3 = '3hrs',
  HRS_12 = '12hrs',
  HRS_24 = '24hrs'
}

export enum RoomStatus {
  AVAILABLE = 'Available',
  OCCUPIED = 'Occupied',
  CLEANING = 'Cleaning',
  MAINTENANCE = 'Maintenance'
}

export enum UserRole {
  CUSTOMER = 'Customer',
  ADMIN = 'Admin'
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  createdAt: string;
}

export interface Room {
  id: string;
  number: string;
  type: RoomType;
  status: RoomStatus;
  price: Record<Duration, number>;
  description: string;
  floor: number;
}

export interface Booking {
  id: string;
  roomId: string;
  roomNumber: string;
  roomType: RoomType;
  userId: string;
  customerName: string;
  customerEmail: string;
  duration: Duration;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  status: 'Pending' | 'Confirmed' | 'CheckedIn' | 'Completed' | 'Cancelled';
  paymentStatus: 'Unpaid' | 'Paid';
  paymentMethod: 'GCash' | 'Cash' | 'Credit';
  transactionId?: string;
  createdAt: string;
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  ip: string;
  severity: 'low' | 'medium' | 'high';
}
