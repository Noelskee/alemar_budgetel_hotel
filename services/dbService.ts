
import { User, Room, Booking, SecurityLog, UserRole } from '../types';
import { INITIAL_ROOMS } from '../constants';

const KEYS = {
  USERS: 'alemar_hms_users',
  ROOMS: 'alemar_hms_rooms',
  BOOKINGS: 'alemar_hms_bookings',
  LOGS: 'alemar_hms_logs',
};

export const db = {
  getUsers: (): User[] => JSON.parse(localStorage.getItem(KEYS.USERS) || '[]'),
  setUsers: (users: User[]) => localStorage.setItem(KEYS.USERS, JSON.stringify(users)),
  
  getRooms: (): Room[] => {
    const stored = localStorage.getItem(KEYS.ROOMS);
    if (!stored) {
      localStorage.setItem(KEYS.ROOMS, JSON.stringify(INITIAL_ROOMS));
      return INITIAL_ROOMS;
    }
    return JSON.parse(stored);
  },
  setRooms: (rooms: Room[]) => localStorage.setItem(KEYS.ROOMS, JSON.stringify(rooms)),
  
  getBookings: (): Booking[] => JSON.parse(localStorage.getItem(KEYS.BOOKINGS) || '[]'),
  setBookings: (bookings: Booking[]) => localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(bookings)),
  
  getLogs: (): SecurityLog[] => JSON.parse(localStorage.getItem(KEYS.LOGS) || '[]'),
  addLog: (log: Omit<SecurityLog, 'id' | 'timestamp'>) => {
    const logs = db.getLogs();
    const newLog: SecurityLog = {
      ...log,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem(KEYS.LOGS, JSON.stringify([newLog, ...logs].slice(0, 100)));
  }
};
