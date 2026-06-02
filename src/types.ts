export type DayOfWeek = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";

export interface Commitment {
  id: string;
  title: string;
  day: DayOfWeek;
  startTime: string; // "HH:MM" e.g., "09:00"
  endTime: string;   // "HH:MM" e.g., "11:30"
  isPersonalBlocked?: boolean; // work, gym, commute, etc.
  isRecurring: boolean;
}

export interface StudentPreferences {
  preferredDurationMin: number; // e.g., 90, 120, 180
  preferredStudyTime: "morning" | "afternoon" | "evening" | "any";
  noisePreference: "silent" | "moderate" | "collaborative";
}

export interface Student {
  id: string;
  name: string;
  email: string;
  course: string;
  year: number;
  timetable: Commitment[];
  preferences: StudentPreferences;
  passwordHash?: string; // Encrypted with salt or pbkdf2
  provider?: "local" | "google";
  avatarUrl?: string;
}

export interface Group {
  id: string;
  name: string;
  subject: string;
  members: string[]; // List of Student IDs
  createdBy: string;  // Student ID
}

export interface PollVote {
  studentId: string;
  preferredSlotId: string; // maps to proposed overlap slots
}

export interface Session {
  id: string;
  groupId: string;
  scheduledTime: {
    day: DayOfWeek;
    startTime: string;
    endTime: string;
  };
  locationId: string;
  attendees: string[]; // Student IDs who RSVPed
  status: "scheduled" | "cancelled" | "completed";
  notes: string;
  agenda: string[];
}

export interface Location {
  id: string;
  name: string;
  building: string;
  capacity: number;
  amenities: string[];
  availability: "Available" | "Booked" | "Check Required";
  noise: "silent" | "moderate" | "collaborative";
  mapEmoji: string;
}

export interface AppNotification {
  id: string;
  studentId: string; // recipient
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "session";
  timestamp: string; // ISO String
  isRead: boolean;
}

export interface RecommendedSlot {
  id: string;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  availableMembers: string[]; // Student IDs
  totalGroupSize: number;
  score: number;
  reasoning: string;
  classProximityReason?: string;
}
