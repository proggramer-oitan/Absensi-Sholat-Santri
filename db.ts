
import { User, AttendanceRecord, AttendanceStatus, PrayerName } from './types';

const USERS_KEY = 'hk_users';
const ATTENDANCE_KEY = 'hk_attendance';

const initialUsers: User[] = [
  { id: '1', fullName: 'Ustadz Ahmad', email: 'admin@hidayatullah.com', role: 'ADMIN', room: 'Kantor Pusat' },
  { id: '2', fullName: 'Muhammad Rizky', studentId: '2024001', email: 'santri@hidayatullah.com', role: 'SANTRI', room: 'Gaza 1' },
  { id: '3', fullName: 'Fulan Bin Fulan', studentId: '2024002', email: 'fulan@hidayatullah.com', role: 'SANTRI', room: 'Gaza 2' },
];

export const getStoredUsers = (): User[] => {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : initialUsers;
};

export const getStoredAttendance = (): AttendanceRecord[] => {
  const data = localStorage.getItem(ATTENDANCE_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveAttendance = (record: AttendanceRecord) => {
  const current = getStoredAttendance();
  // Update if exists for same user, same date, same prayer
  const filtered = current.filter(r => !(r.userId === record.userId && r.date === record.date && r.prayer === record.prayer));
  const updated = [...filtered, record];
  localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(updated));
};

export const getTodayAttendance = (date: string) => {
  return getStoredAttendance().filter(r => r.date === date);
};
