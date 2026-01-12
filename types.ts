
export type Role = 'ADMIN' | 'SANTRI';

export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  PERMISSION = 'PERMISSION',
  SICK = 'SICK',
  ABSENT = 'ABSENT'
}

export type PrayerName = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export interface User {
  id: string;
  fullName: string;
  studentId?: string;
  room: string;
  role: Role;
  email: string;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  date: string; // ISO Date
  prayer: PrayerName;
  status: AttendanceStatus;
  timestamp: string;
  recordedBy: string; // Admin ID or 'SELF'
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
