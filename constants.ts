
import { RoomType, Duration, RoomStatus, Room } from './types';

export const ROOM_PRICES: Record<RoomType, Record<Duration, number>> = {
  [RoomType.SINGLE]: { [Duration.HRS_3]: 15, [Duration.HRS_12]: 40, [Duration.HRS_24]: 70 },
  [RoomType.DOUBLE]: { [Duration.HRS_3]: 20, [Duration.HRS_12]: 55, [Duration.HRS_24]: 95 },
  [RoomType.STANDARD]: { [Duration.HRS_3]: 25, [Duration.HRS_12]: 65, [Duration.HRS_24]: 115 },
  [RoomType.DELUXE]: { [Duration.HRS_3]: 35, [Duration.HRS_12]: 85, [Duration.HRS_24]: 155 },
  [RoomType.SUPER_DELUXE]: { [Duration.HRS_3]: 50, [Duration.HRS_12]: 125, [Duration.HRS_24]: 225 },
  [RoomType.SUPER_DUPER]: { [Duration.HRS_3]: 85, [Duration.HRS_12]: 210, [Duration.HRS_24]: 375 }
};

export const INITIAL_ROOMS: Room[] = [
  { id: '101', number: '101', type: RoomType.SINGLE, status: RoomStatus.AVAILABLE, price: ROOM_PRICES[RoomType.SINGLE], description: 'Perfect for solo travelers with all essentials.', floor: 1 },
  { id: '102', number: '102', type: RoomType.SINGLE, status: RoomStatus.AVAILABLE, price: ROOM_PRICES[RoomType.SINGLE], description: 'Perfect for solo travelers with all essentials.', floor: 1 },
  { id: '201', number: '201', type: RoomType.DOUBLE, status: RoomStatus.OCCUPIED, price: ROOM_PRICES[RoomType.DOUBLE], description: 'Spacious for couples, features a queen-sized bed.', floor: 2 },
  { id: '202', number: '202', type: RoomType.DOUBLE, status: RoomStatus.AVAILABLE, price: ROOM_PRICES[RoomType.DOUBLE], description: 'Spacious for couples, features a queen-sized bed.', floor: 2 },
  { id: '301', number: '301', type: RoomType.STANDARD, status: RoomStatus.CLEANING, price: ROOM_PRICES[RoomType.STANDARD], description: 'Balanced economy and comfort for business trips.', floor: 3 },
  { id: '401', number: '401', type: RoomType.DELUXE, status: RoomStatus.AVAILABLE, price: ROOM_PRICES[RoomType.DELUXE], description: 'Premium amenities including mini-fridge and 4K TV.', floor: 4 },
  { id: '501', number: '501', type: RoomType.SUPER_DELUXE, status: RoomStatus.AVAILABLE, price: ROOM_PRICES[RoomType.SUPER_DELUXE], description: 'Ultimate luxury with balcony view and personalized service.', floor: 5 },
  { id: '601', number: '601', type: RoomType.SUPER_DUPER, status: RoomStatus.AVAILABLE, price: ROOM_PRICES[RoomType.SUPER_DUPER], description: 'The absolute presidential suite experience. Best in class.', floor: 6 },
];
