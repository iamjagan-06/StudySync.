import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { 
  Student, Group, Commitment, Session, Location, 
  AppNotification, RecommendedSlot, DayOfWeek 
} from "./src/types";

const app = express();
app.use(express.json());

const PORT = 3000;
const STORE_PATH = path.join(process.cwd(), "data-store.json");

// Define preseeded mock data
const INITIAL_STUDENTS: Student[] = [
  {
    id: "alice",
    name: "Alice Smith",
    email: "alice@university.edu",
    course: "Computer Science",
    year: 3,
    timetable: [
      { id: "c1", title: "CS-301 Design and Analysis of Algorithms", day: "Monday", startTime: "10:00", endTime: "12:00", isRecurring: true },
      { id: "c2", title: "CS-301 Design and Analysis of Algorithms", day: "Wednesday", startTime: "10:00", endTime: "12:00", isRecurring: true },
      { id: "c3", title: "PHYS-201 Quantum Physics Intro", day: "Tuesday", startTime: "14:00", endTime: "15:30", isRecurring: true },
      { id: "c4", title: "PHYS-201 Quantum Physics Intro", day: "Thursday", startTime: "14:00", endTime: "15:30", isRecurring: true },
      { id: "c5", title: "Part-time Tutor Work", day: "Friday", startTime: "13:00", endTime: "16:00", isPersonalBlocked: true, isRecurring: true },
    ],
    preferences: {
      preferredDurationMin: 120,
      preferredStudyTime: "afternoon",
      noisePreference: "moderate"
    }
  },
  {
    id: "bob",
    name: "Bob Jones",
    email: "bob@university.edu",
    course: "Software Engineering",
    year: 3,
    timetable: [
      { id: "b1", title: "CS-301 Design and Analysis of Algorithms", day: "Monday", startTime: "10:00", endTime: "12:00", isRecurring: true },
      { id: "b2", title: "CS-301 Design and Analysis of Algorithms", day: "Wednesday", startTime: "10:00", endTime: "12:00", isRecurring: true },
      { id: "b3", title: "SE-310 Agile Methodology Lab", day: "Tuesday", startTime: "09:00", endTime: "12:00", isRecurring: true },
      { id: "b4", title: "Gym Workouts", day: "Monday", startTime: "07:30", endTime: "09:00", isPersonalBlocked: true, isRecurring: true },
      { id: "b5", title: "Gym Workouts", day: "Wednesday", startTime: "07:30", endTime: "09:00", isPersonalBlocked: true, isRecurring: true },
      { id: "b6", title: "Gym Workouts", day: "Friday", startTime: "07:30", endTime: "09:00", isPersonalBlocked: true, isRecurring: true },
      { id: "b7", title: "Supermarket Job", day: "Monday", startTime: "17:00", endTime: "21:00", isPersonalBlocked: true, isRecurring: true },
      { id: "b8", title: "Supermarket Job", day: "Wednesday", startTime: "17:00", endTime: "21:00", isPersonalBlocked: true, isRecurring: true },
    ],
    preferences: {
      preferredDurationMin: 90,
      preferredStudyTime: "afternoon",
      noisePreference: "collaborative"
    }
  },
  {
    id: "charlie",
    name: "Charlie Brown",
    email: "charlie@university.edu",
    course: "Data Science",
    year: 2,
    timetable: [
      { id: "ch1", title: "STATS-250 Probability Theory", day: "Monday", startTime: "14:00", endTime: "16:00", isRecurring: true },
      { id: "ch2", title: "STATS-250 Probability Theory", day: "Wednesday", startTime: "14:00", endTime: "16:00", isRecurring: true },
      { id: "ch3", title: "MATH-302 Linear Algebra", day: "Tuesday", startTime: "10:00", endTime: "12:00", isRecurring: true },
      { id: "ch4", title: "MATH-302 Linear Algebra", day: "Thursday", startTime: "10:00", endTime: "12:00", isRecurring: true },
      { id: "ch5", title: "Commute from Suburbs", day: "Tuesday", startTime: "08:00", endTime: "09:30", isPersonalBlocked: true, isRecurring: true },
      { id: "ch6", title: "Commute from Suburbs", day: "Thursday", startTime: "08:00", endTime: "09:30", isPersonalBlocked: true, isRecurring: true },
    ],
    preferences: {
      preferredDurationMin: 180,
      preferredStudyTime: "morning",
      noisePreference: "silent"
    }
  },
  {
    id: "diana",
    name: "Diana Prince",
    email: "diana@university.edu",
    course: "Information Systems",
    year: 3,
    timetable: [
      { id: "d1", title: "IS-350 Enterprise Tech Systems", day: "Monday", startTime: "09:00", endTime: "11:00", isRecurring: true },
      { id: "d2", title: "IS-350 Enterprise Tech Systems", day: "Thursday", startTime: "09:00", endTime: "11:00", isRecurring: true },
      { id: "d3", title: "CS-301 Design and Analysis of Algorithms", day: "Tuesday", startTime: "16:00", endTime: "18:00", isRecurring: true },
      { id: "d4", title: "Art & Pottery Hobby Class", day: "Wednesday", startTime: "18:00", endTime: "20:00", isPersonalBlocked: true, isRecurring: true },
    ],
    preferences: {
      preferredDurationMin: 120,
      preferredStudyTime: "afternoon",
      noisePreference: "collaborative"
    }
  },
  {
    id: "ethan",
    name: "Ethan Hunt",
    email: "ethan@university.edu",
    course: "Cyber Security",
    year: 4,
    timetable: [
      { id: "e1", title: "SEC-401 Network Intrusion", day: "Monday", startTime: "15:00", endTime: "18:00", isRecurring: true },
      { id: "e2", title: "SEC-401 Network Intrusion", day: "Friday", startTime: "15:00", endTime: "18:00", isRecurring: true },
      { id: "e3", title: "SEC-499 Capstone Project Lab", day: "Tuesday", startTime: "13:00", endTime: "16:00", isRecurring: true },
      { id: "e4", title: "Weekly Security Briefing Work", day: "Wednesday", startTime: "08:00", endTime: "12:00", isPersonalBlocked: true, isRecurring: true },
      { id: "e5", title: "Cyber-defense Competition Prep", day: "Thursday", startTime: "18:00", endTime: "21:00", isPersonalBlocked: true, isRecurring: true },
    ],
    preferences: {
      preferredDurationMin: 90,
      preferredStudyTime: "any",
      noisePreference: "moderate"
    }
  }
];

const INITIAL_GROUPS: Group[] = [
  {
    id: "g1",
    name: "CS-301 Algorithms Group",
    subject: "Design & Analysis of Algorithms",
    members: ["alice", "bob", "charlie"],
    createdBy: "alice"
  },
  {
    id: "g2",
    name: "Information & Algorithms",
    subject: "Tech Systems and Algorithms Integration",
    members: ["alice", "bob", "diana", "ethan"],
    createdBy: "diana"
  }
];

const INITIAL_LOCATIONS: Location[] = [
  {
    id: "loc1",
    name: "Library Group Study Pod 3B",
    building: "Main Academic Library (2nd Floor)",
    capacity: 4,
    amenities: ["Wi-Fi", "Whiteboard", "Power Outlets", "Comfortable Chairs"],
    availability: "Available",
    noise: "moderate",
    mapEmoji: "📚"
  },
  {
    id: "loc2",
    name: "Engineering Hall Room 102",
    building: "Engineering Block A",
    capacity: 6,
    amenities: ["Wi-Fi", "Whiteboard", "Power Outlets", "Wall-mounted TV/Monitor"],
    availability: "Available",
    noise: "collaborative",
    mapEmoji: "🏗️"
  },
  {
    id: "loc3",
    name: "Library Basement Quiet Corner",
    building: "Main Academic Library (Basement)",
    capacity: 2,
    amenities: ["Wi-Fi", "Quiet Dividers", "Individual Desk Light", "Power Outlets"],
    availability: "Check Required",
    noise: "silent",
    mapEmoji: "🤫"
  },
  {
    id: "loc4",
    name: "Student Union Collaboration Space",
    building: "Campus Student Center",
    capacity: 10,
    amenities: ["Wi-Fi", "Movable Whiteboards", "Sofa Seats", "Projector Screen"],
    availability: "Booked",
    noise: "collaborative",
    mapEmoji: "🍕"
  },
  {
    id: "loc5",
    name: "Science Block Seminar Room 4A",
    building: "Natural Sciences Wing",
    capacity: 8,
    amenities: ["Wi-Fi", "Power Outlets", "Smart Board", "Marker Set"],
    availability: "Available",
    noise: "moderate",
    mapEmoji: "🔬"
  }
];

const INITIAL_SESSIONS: Session[] = [
  {
    id: "s1",
    groupId: "g1",
    scheduledTime: {
      day: "Wednesday",
      startTime: "12:15",
      endTime: "13:45"
    },
    locationId: "loc1",
    attendees: ["alice", "bob"],
    status: "scheduled",
    notes: "Welcome study session. Let's make sure everyone has read Chapter 3 on Divide-and-Conquer algorithms. Bring paper and pens!",
    agenda: [
      "Merge Sort review (20 mins)",
      "Recurrence relations using Master Theorem (30 mins)",
      "Practice setting up recursion trees (40 mins)"
    ]
  },
  {
    id: "s2",
    groupId: "g2",
    scheduledTime: {
      day: "Thursday",
      startTime: "11:30",
      endTime: "13:30"
    },
    locationId: "loc2",
    attendees: ["diana", "alice", "bob"],
    status: "scheduled",
    notes: "Integrating algorithms with enterprise databases. Review Bob's agile draft.",
    agenda: [
      "Review agile methodology milestones",
      "Check list of security restrictions on remote procedures",
      "Draft presentation structure"
    ]
  }
];

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "n1",
    studentId: "alice",
    title: "Algorithms Group Active",
    message: "Your study group has been activated! Alice, Bob, and Charlie can now sync schedules.",
    type: "info",
    timestamp: new Date().toISOString(),
    isRead: false
  },
  {
    id: "n2",
    studentId: "alice",
    title: "Upcoming Study Session Wed",
    message: "Reminder: 'CS-301 Algorithms Group' meets this Wednesday at 12:15 PM in Pod 3B.",
    type: "session",
    timestamp: new Date().toISOString(),
    isRead: false
  }
];

// Complete Database State structure
interface AppState {
  students: Student[];
  groups: Group[];
  locations: Location[];
  sessions: Session[];
  notifications: AppNotification[];
}

let state: AppState = {
  students: INITIAL_STUDENTS,
  groups: INITIAL_GROUPS,
  locations: INITIAL_LOCATIONS,
  sessions: INITIAL_SESSIONS,
  notifications: INITIAL_NOTIFICATIONS
};

// Secure Session cache and dynamic credentials helper
const activeSessions = new Map<string, string>(); // token -> studentId

const hashPassword = (password: string): string => {
  return crypto.pbkdf2Sync(password, "studysync-salt-system", 1000, 64, "sha512").toString("hex");
};

const ensureStudentCredentials = (studentsList: Student[]) => {
  const defaultHash = hashPassword("password123");
  studentsList.forEach(s => {
    if (!s.passwordHash) {
      s.passwordHash = defaultHash;
    }
    if (!s.provider) {
      s.provider = "local";
    }
  });
};

const getAuthStudent = (req: express.Request): Student | null => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.substring(7);
  const studentId = activeSessions.get(token);
  if (!studentId) return null;
  return state.students.find(s => s.id === studentId) || null;
};

// State Persistence Helpers
const loadState = () => {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const data = fs.readFileSync(STORE_PATH, "utf-8");
      state = JSON.parse(data);
      ensureStudentCredentials(state.students);
      console.log("State successfully loaded from data-store.json (authenticated credentials verified)");
    } else {
      ensureStudentCredentials(state.students);
      saveState();
    }
  } catch (error) {
    console.error("Error loading state, using preseeded memory model", error);
    ensureStudentCredentials(state.students);
  }
};

const saveState = () => {
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), "utf-8");
  } catch (error) {
    console.error("Error saving state to file", error);
  }
};

// Initial load
loadState();

// Core Scheduling Algorithm Helper
// A 30-minute availability slot finder
const DAYS: DayOfWeek[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Parse time "HH:MM" to index from 7:00 AM (0 representing 07:00 - 07:30)
const parseTimeToMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

const minutesToTimeString = (mins: number) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, '0')}`;
};

// Check if a user's commitment overlaps with a time window [startMins, endMins]
const isUserBusyAtWindow = (student: Student, day: DayOfWeek, startMins: number, endMins: number) => {
  const dailyCommits = student.timetable.filter(c => c.day === day);
  for (const commit of dailyCommits) {
    const cStart = parseTimeToMinutes(commit.startTime);
    const cEnd = parseTimeToMinutes(commit.endTime);
    // Overlap if commit start lies before slot end, and commit end lies after slot start
    if (cStart < endMins && cEnd > startMins) {
      return true;
    }
  }
  return false;
};

// Calculate ranking recommendations for a group
const computeGroupOverlaps = (group: Group, minDurationMin: number = 90): RecommendedSlot[] => {
  const groupSize = group.members.length;
  if (groupSize === 0) return [];

  const students = state.students.filter(s => group.members.includes(s.id));
  const recommendations: RecommendedSlot[] = [];

  const START_DAY_MINS = 7 * 60;   // 7AM
  const END_DAY_MINS = 22 * 60;    // 10PM
  const TIME_STEP_MINS = 30;

  // We scan day by day
  for (const day of DAYS) {
    // Generate potential windows of different durations (e.g., 90, 120, 150, 180, 240 minutes)
    const possibleDurations = [90, 120, 150, 180, 240].filter(d => d >= minDurationMin);

    for (const duration of possibleDurations) {
      // Step through start points
      for (let startMins = START_DAY_MINS; startMins + duration <= END_DAY_MINS; startMins += TIME_STEP_MINS) {
        const endMins = startMins + duration;

        // Count who is available
        const availableMembers: string[] = [];
        for (const student of students) {
          if (!isUserBusyAtWindow(student, day, startMins, endMins)) {
            availableMembers.push(student.id);
          }
        }

        // We only care if at least 2 members are free
        if (availableMembers.length < 2) continue;

        // Calculate scores
        // 1. Attendance (0.5 weight)
        const attendanceFrac = availableMembers.length / groupSize;
        const attendanceScore = attendanceFrac * 0.5;

        // 2. Optimal Duration (0.3 weight): 90-180 min preferred, too long has a slight penalty
        let durationScore = 1.0;
        if (duration === 90) durationScore = 0.8;
        else if (duration === 120) durationScore = 1.0;
        else if (duration === 150) durationScore = 1.0;
        else if (duration === 180) durationScore = 1.0;
        else if (duration > 180) durationScore = 0.7; // too long leads to study fatigue
        const finalDurationScore = durationScore * 0.3;

        // 3. Time of day score (0.2 weight)
        // Afternoon (12-5) or lunch (11-2) are golden. Late night/early morning are lower.
        let timeOfDayScore = 0.8;
        const startHour = Math.floor(startMins / 60);
        const endHour = Math.floor(endMins / 60);

        if (startHour >= 12 && endHour <= 17) {
          timeOfDayScore = 1.0; // Afternoon
        } else if (startHour >= 9 && endHour <= 12) {
          timeOfDayScore = 0.9; // Morning classes
        } else if (startHour >= 17 && endHour <= 20) {
          timeOfDayScore = 0.7; // Evening
        } else if (startHour < 9 || endHour > 20) {
          timeOfDayScore = 0.4; // early morning or late night
        }
        const finalTimeOfDayScore = timeOfDayScore * 0.2;

        const score = Number((attendanceScore + finalDurationScore + finalTimeOfDayScore).toFixed(2));

        // Format times
        const startTimeStr = minutesToTimeString(startMins);
        const endTimeStr = minutesToTimeString(endMins);

        // Build Reasoning explanation
        let reasons: string[] = [
          `${availableMembers.length} of ${groupSize} members accessible (${Math.round(attendanceFrac * 100)}%)`,
          `Balanced duration of ${duration} minutes`
        ];

        if (timeOfDayScore === 1.0) reasons.push("Optimal afternoon study time comfort");
        else if (timeOfDayScore === 0.9) reasons.push("Good morning window before lunch fatigue");
        else if (timeOfDayScore === 0.4) reasons.push("Anti-boundary schedule (early/late slot)");

        // Add class proximity reasoning
        let proximityDetail = "";
        let nearbyClassesCount = 0;
        for (const student of students) {
          // Check if student has commitment ending shortly before this window starts, or starting shortly after it ends
          const endingBefore = student.timetable.find(c => {
            if (c.day !== day) return false;
            const cEnd = parseTimeToMinutes(c.endTime);
            const diff = startMins - cEnd;
            return diff >= 0 && diff <= 45;
          });
          const startingAfter = student.timetable.find(c => {
            if (c.day !== day) return false;
            const cStart = parseTimeToMinutes(c.startTime);
            const diff = cStart - endMins;
            return diff >= 0 && diff <= 45;
          });

          if (endingBefore) {
            nearbyClassesCount++;
            proximityDetail = `Convenes directly after ${student.name.split(" ")[0]}'s '${endingBefore.title}' lecture.`;
          } else if (startingAfter) {
            nearbyClassesCount++;
            proximityDetail = `Schedules nicely before ${student.name.split(" ")[0]}'s '${startingAfter.title}' class.`;
          }
        }

        if (nearbyClassesCount > 0) {
          reasons.push(`Saves transit: coordinates around student campus lectures`);
        }

        recommendations.push({
          id: `${day.substring(0, 3)}-${startTimeStr.replace(":", "")}-${duration}`,
          day,
          startTime: startTimeStr,
          endTime: endTimeStr,
          durationMinutes: duration,
          availableMembers,
          totalGroupSize: groupSize,
          score,
          reasoning: reasons.join(". "),
          classProximityReason: proximityDetail || undefined
        });
      }
    }
  }

  // Rank and filter overlapping windows (e.g., if we recommend "Tuesday 10:00-11:30" and "Tuesday 10:00-12:00", we should clean up overlap duplicate values)
  recommendations.sort((a, b) => b.score - a.score || b.durationMinutes - a.durationMinutes);

  const filtered: RecommendedSlot[] = [];
  const visitedTimes = new Set<string>();

  for (const rec of recommendations) {
    const key = `${rec.day}-${rec.startTime}`;
    // Limit suggestions to unique start-times per day to maintain healthy variety
    if (!visitedTimes.has(key)) {
      visitedTimes.add(key);
      filtered.push(rec);
    }
    if (filtered.length >= 5) break; // Limit suggestions strictly to top 5
  }

  return filtered;
};

// ==========================================
// REST API ENDPOINTS
// ==========================================

// Authenticated Route Helpers
// 0. AUTH ROUTE CONTROLLERS
app.post("/api/auth/signup", (req, res) => {
  const { name, email, course, year, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required" });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existing = state.students.find(s => s.email.toLowerCase().trim() === normalizedEmail);
  if (existing) {
    return res.status(400).json({ error: "Email is already registered" });
  }

  const studentId = name.toLowerCase().replace(/[^a-z0-9]/g, "") + "-" + Math.floor(1000 + Math.random() * 9000);
  const passwordHash = hashPassword(password);

  const newStudent: Student = {
    id: studentId,
    name,
    email: normalizedEmail,
    course: course || "Computer Science",
    year: Number(year) || 1,
    timetable: [],
    preferences: {
      preferredDurationMin: 120,
      preferredStudyTime: "afternoon",
      noisePreference: "moderate"
    },
    passwordHash,
    provider: "local",
    avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`
  };

  state.students.push(newStudent);

  // Auto-generate a welcome notification
  state.notifications.push({
    id: "notif-wel-" + Date.now(),
    studentId: studentId,
    title: "Welcome to StudySync!",
    message: `Hi ${name}! Setup your StudySync profile and timetable to find group overlaps immediately.`,
    type: "success",
    timestamp: new Date().toISOString(),
    isRead: false
  });

  saveState();

  const token = "session-" + crypto.randomUUID();
  activeSessions.set(token, studentId);

  res.json({ token, student: newStudent });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const student = state.students.find(s => s.email.toLowerCase().trim() === normalizedEmail);

  if (!student) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  if (student.provider === "google") {
    return res.status(400).json({ error: "This email is registered with Google. Please use Google Sign-In." });
  }

  const computedHash = hashPassword(password);
  if (student.passwordHash !== computedHash) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = "session-" + crypto.randomUUID();
  activeSessions.set(token, student.id);

  res.json({ token, student });
});

app.post("/api/auth/google-login", (req, res) => {
  const { email, name, avatarUrl } = req.body;
  if (!email || !name) {
    return res.status(400).json({ error: "Google email and name are required" });
  }

  const normalizedEmail = email.toLowerCase().trim();
  let student = state.students.find(s => s.email.toLowerCase().trim() === normalizedEmail);

  if (!student) {
    // Create new student with Google Login automatically
    const studentId = name.toLowerCase().replace(/[^a-z0-9]/g, "") + "-" + Math.floor(1000 + Math.random() * 9000);
    student = {
      id: studentId,
      name,
      email: normalizedEmail,
      course: "Computer Science",
      year: 1,
      timetable: [],
      preferences: {
        preferredDurationMin: 120,
        preferredStudyTime: "afternoon",
        noisePreference: "moderate"
      },
      provider: "google",
      avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`
    };

    state.students.push(student);

    state.notifications.push({
      id: "notif-wel-" + Date.now(),
      studentId: studentId,
      title: "Google linked successfully!",
      message: `Welcome ${name}! Setup your StudySync profile and timetable to find group overlaps immediately.`,
      type: "success",
      timestamp: new Date().toISOString(),
      isRead: false
    });

    saveState();
  } else {
    // If student exists but doesn't have Google provider, enable it
    if (student.provider !== "google") {
      student.provider = "google";
      student.avatarUrl = avatarUrl || student.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`;
      saveState();
    }
  }

  const token = "session-" + crypto.randomUUID();
  activeSessions.set(token, student.id);

  res.json({ token, student });
});

app.get("/api/auth/me", (req, res) => {
  const student = getAuthStudent(req);
  if (!student) {
    return res.status(401).json({ error: "Session expired or unauthorized" });
  }
  res.json(student);
});

app.post("/api/auth/logout", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    activeSessions.delete(token);
  }
  res.json({ success: true });
});

// 1. Get entire app state
app.get("/api/state", (req, res) => {
  res.json(state);
});

// 2. Fetch specific student, creating if email is provided and student doesn't exist
app.get("/api/students/:id", (req, res) => {
  const student = state.students.find(s => s.id === req.params.id);
  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }
  res.json(student);
});

// 3. Create or Edit student profile
app.post("/api/students", (req, res) => {
  const { id, name, email, course, year, preferences } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: "Name and email are required" });
  }

  const studentId = id || name.toLowerCase().replace(/[^a-z0-9]/g, "");
  let index = state.students.findIndex(s => s.id === studentId);

  const updatedStudent: Student = {
    id: studentId,
    name,
    email,
    course: course || "Undeclared",
    year: Number(year) || 1,
    timetable: index >= 0 ? state.students[index].timetable : [],
    preferences: preferences || {
      preferredDurationMin: 120,
      preferredStudyTime: "afternoon",
      noisePreference: "moderate"
    }
  };

  if (index >= 0) {
    state.students[index] = updatedStudent;
  } else {
    state.students.push(updatedStudent);
    // Auto add notification for newly registered student
    state.notifications.push({
      id: "notif-wel-" + Date.now(),
      studentId: studentId,
      title: "Welcome aboard to Study System!",
      message: `Hi ${name}! Complete your profile's timetable, then create or join an academic group to overlap free slots.`,
      type: "info",
      timestamp: new Date().toISOString(),
      isRead: false
    });
  }

  saveState();
  res.json(updatedStudent);
});

// 4. Update student timetable commitment (Add or Delete)
app.post("/api/students/:id/timetable", (req, res) => {
  const studentId = req.params.id;
  const student = state.students.find(s => s.id === studentId);
  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }

  const { action, commitmentId, title, day, startTime, endTime, isPersonalBlocked, isRecurring } = req.body;

  if (action === "add") {
    if (!title || !day || !startTime || !endTime) {
      return res.status(400).json({ error: "Title, day, start and end times are required" });
    }
    const newCommit: Commitment = {
      id: "commit-" + Date.now(),
      title,
      day,
      startTime,
      endTime,
      isPersonalBlocked: !!isPersonalBlocked,
      isRecurring: !!isRecurring
    };
    student.timetable.push(newCommit);
  } else if (action === "delete") {
    student.timetable = student.timetable.filter(c => c.id !== commitmentId);
  } else if (action === "bulk") {
    // CSV/JSON bulk import
    const { timetable } = req.body;
    if (Array.isArray(timetable)) {
      student.timetable = timetable.map((c: any, index: number) => ({
        id: `commit-${Date.now()}-${index}`,
        title: c.title || "Commitment",
        day: c.day || "Monday",
        startTime: c.startTime || "09:00",
        endTime: c.endTime || "10:00",
        isPersonalBlocked: !!c.isPersonalBlocked,
        isRecurring: c.isRecurring !== false
      }));
    }
  }

  saveState();
  res.json(student);
});

// 5. Create a study group
app.post("/api/groups", (req, res) => {
  const { name, subject, createdBy } = req.body;
  if (!name || !subject || !createdBy) {
    return res.status(400).json({ error: "Name, subject, and owner are required" });
  }

  const groupId = "g-" + name.toLowerCase().replace(/[^a-z0-9]/g, "-") + "-" + Math.floor(Math.random() * 1000);
  const newGroup: Group = {
    id: groupId,
    name,
    subject,
    members: [createdBy],
    createdBy
  };

  state.groups.push(newGroup);
  
  // Alert owner
  state.notifications.push({
    id: "n-grp-" + Date.now(),
    studentId: createdBy,
    title: `Group Created: ${name}`,
    message: `Invite members using the invite code: "${groupId}". Synced with your calendar availability automatically.`,
    type: "success",
    timestamp: new Date().toISOString(),
    isRead: false
  });

  saveState();
  res.json(newGroup);
});

// 6. Join group with invite code
app.post("/api/groups/join", (req, res) => {
  const { code, studentId } = req.body;
  if (!code || !studentId) {
    return res.status(400).json({ error: "Group code and Student ID are required" });
  }

  const group = state.groups.find(g => g.id === code.trim());
  if (!group) {
    return res.status(444).json({ error: "Group not found. Double check your code." });
  }

  if (group.members.includes(studentId)) {
    return res.status(400).json({ error: "You are already a member of this group!" });
  }

  if (group.members.length >= 10) {
    return res.status(400).json({ error: "Group is full! Limit of 10 students reached." });
  }

  group.members.push(studentId);

  // Notify members
  const joiningStudent = state.students.find(s => s.id === studentId);
  const studentName = joiningStudent ? joiningStudent.name : "A new student";

  for (const mId of group.members) {
    state.notifications.push({
      id: `n-join-${Date.now()}-${mId}`,
      studentId: mId,
      title: `New member in ${group.name}`,
      message: `${studentName} has joined the group. Recommended slots have been re-calculated.`,
      type: "info",
      timestamp: new Date().toISOString(),
      isRead: false
    });
  }

  saveState();
  res.json(group);
});

// 7. Get calculated slot overlaps for a group
app.get("/api/groups/:id/overlaps", (req, res) => {
  const group = state.groups.find(g => g.id === req.params.id);
  if (!group) {
    return res.status(404).json({ error: "Group not found" });
  }
  const minDuration = Number(req.query.minDuration) || 90;
  const resultSlots = computeGroupOverlaps(group, minDuration);
  res.json(resultSlots);
});

// 8. Create a study session
app.post("/api/sessions", (req, res) => {
  const { groupId, day, startTime, endTime, locationId, writerId, notes, agenda } = req.body;
  if (!groupId || !day || !startTime || !endTime || !locationId || !writerId) {
    return res.status(400).json({ error: "Missing required session parameters" });
  }

  const newSession: Session = {
    id: "session-" + Date.now(),
    groupId,
    scheduledTime: { day, startTime, endTime },
    locationId,
    attendees: [writerId], // creator auto RSVPs
    status: "scheduled",
    notes: notes || "No notes preseeded. Click to edit in session card.",
    agenda: agenda || ["Intro and Agenda Outline", "Main subject practice questions", "Review action items"]
  };

  state.sessions.push(newSession);

  // Notify all group members about the new session
  const group = state.groups.find(g => g.id === groupId);
  if (group) {
    for (const mId of group.members) {
      if (mId !== writerId) {
        state.notifications.push({
          id: `n-ses-${Date.now()}-${mId}`,
          studentId: mId,
          title: `New session scheduled: ${group.name}`,
          message: `Scheduled on ${day} @ ${startTime} at ${state.locations.find(l => l.id === locationId)?.name || 'campus'}. Please RSVP!`,
          type: "session",
          timestamp: new Date().toISOString(),
          isRead: false
        });
      }
    }
  }

  saveState();
  res.json(newSession);
});

// 9. RSVP to a study session
app.post("/api/sessions/:id/rsvp", (req, res) => {
  const session = state.sessions.find(s => s.id === req.params.id);
  if (!session) {
    return res.status(404).json({ error: "Session not found" });
  }

  const { studentId, status } = req.body; // status is 'going' or 'not going'

  if (status === "going") {
    if (!session.attendees.includes(studentId)) {
      session.attendees.push(studentId);
    }
  } else {
    session.attendees = session.attendees.filter(id => id !== studentId);
  }

  saveState();
  res.json(session);
});

// 10. Update session notes & agenda details (co-author live editing)
app.post("/api/sessions/:id/notes", (req, res) => {
  const session = state.sessions.find(s => s.id === req.params.id);
  if (!session) {
    return res.status(404).json({ error: "Session not found" });
  }

  const { notes, agenda } = req.body;
  if (notes !== undefined) session.notes = notes;
  if (agenda !== undefined) session.agenda = agenda;

  saveState();
  res.json(session);
});

// 11. Delete or Cancel study session
app.post("/api/sessions/:id/cancel", (req, res) => {
  const session = state.sessions.find(s => s.id === req.params.id);
  if (!session) {
    return res.status(404).json({ error: "Session not found" });
  }

  session.status = "cancelled";

  // Notify members
  const group = state.groups.find(g => g.id === session.groupId);
  if (group) {
    for (const mId of group.members) {
      state.notifications.push({
        id: `n-cancel-${Date.now()}-${mId}`,
        studentId: mId,
        title: `Session Cancelled in ${group.name}`,
        message: `The study block on ${session.scheduledTime.day} at ${session.scheduledTime.startTime} has been cancelled.`,
        type: "warning",
        timestamp: new Date().toISOString(),
        isRead: false
      });
    }
  }

  saveState();
  res.json(session);
});

// 12. Complete Study Session (For history stats)
app.post("/api/sessions/:id/complete", (req, res) => {
  const session = state.sessions.find(s => s.id === req.params.id);
  if (!session) {
    return res.status(404).json({ error: "Session not found" });
  }

  session.status = "completed";
  saveState();
  res.json(session);
});

// 13. Notifications clear
app.post("/api/notifications/clear", (req, res) => {
  const { studentId } = req.body;
  state.notifications = state.notifications.filter(n => n.studentId !== studentId);
  saveState();
  res.json({ success: true });
});

// 14. Mark specific notification status
app.post("/api/notifications/:id/read", (req, res) => {
  const notif = state.notifications.find(n => n.id === req.params.id);
  if (notif) {
    notif.isRead = true;
  }
  saveState();
  res.json({ success: true });
});

// 15. Server-side AI generator: Gemini study agenda prepper
app.post("/api/ai/agenda", async (req, res) => {
  const { subject, durationMinutes, groupNotes } = req.body;
  if (!subject) {
    return res.status(400).json({ error: "Subject is required to generate custom prep details" });
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    // Optional integration handler: Fail gracefully and provide a smart, professional study plan
    const fallbackText = `**[AI ASSISTANT NOTE]** Configure your Gemini API secret in settings to get interactive custom dynamic study guides! Here's a default scholarly study block schedule for **${subject}** (${durationMinutes || 120} minutes):

### 🎯 High-Yield Objectives
1. Summarize core terminology and definitions (Approx. 20 mins)
2. Interactive peer-quizzing on active recall topics (Approx. 40 mins)
3. Breakdown of complex practice exercises under silent timed conditions (Approx. 45 mins)
4. Group debrief, mistake cataloging, and topic assignations for next week (Approx. 15 mins)

### 💡 Suggested Collaborative Strategy
*Avoid passive reading! Use whiteboards or shared slides to draw systems out together.*`;
    return res.json({ text: fallbackText });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const promptMessage = `
You are an expert academic coach in university study environments.
A study group is meeting for a session with these details:
- Subject: ${subject}
- Scheduled duration: ${durationMinutes || 120} minutes
- Group session notes/interests: ${groupNotes || "Standard collaborative exam/assignment preparation"}

Generate a highly structured, timed, professional Study Agenda and Prep Checklist for this group.
Keep the tone encouraging, academic, and highly practical.
Limit output to elegant, clean Markdown text.
Identify:
1. A Minute-by-Minute breakdown fitting the designated duration (${durationMinutes || 120} mins).
2. "High-Yield Topics" to review with suggested peer-testing questions.
3. Interactive group study advice (e.g. active recall techniques or rapid concept mapping) tailored nicely for this subject.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptMessage,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API error", error);
    res.status(500).json({ error: "Could not generate AI agenda. Please retry.", details: error.message });
  }
});

// Configure Vite or Static Serve middleware
let isProduction = process.env.NODE_ENV === "production";

const startServer = async () => {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  if (!process.env.VERCEL) {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Study Session Scheduler running on port ${PORT}`);
    });
  }
};

startServer();

export default app;
