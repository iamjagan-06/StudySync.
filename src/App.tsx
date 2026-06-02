import { useState, useEffect } from "react";
import { 
  Student, Group, Session, Location, 
  AppNotification, RecommendedSlot 
} from "./types";
import { 
  LayoutDashboard, Calendar, Users, 
  Compass, Brain, Bell, Loader2, CheckSquare, Sparkles, LogOut 
} from "lucide-react";

import StudentTimetable from "./components/StudentTimetable";
import GroupList from "./components/GroupList";
import SchedulingDashboard from "./components/SchedulingDashboard";
import LocationExplorer from "./components/LocationExplorer";
import SessionCalendar from "./components/SessionCalendar";
import NotificationPanel from "./components/NotificationPanel";
import AnalyticsPanel from "./components/AnalyticsPanel";
import AIPresentationHelper from "./components/AIPresentationHelper";
import AuthScreen from "./components/AuthScreen";

type TabName = "dashboard" | "timetable" | "groups" | "spaces" | "ai";

export default function App() {
  // Global App States
  const [students, setStudents] = useState<Student[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  
  // Auth state parameters
  const [authToken, setAuthToken] = useState<string | null>(localStorage.getItem("studysync_auth_token"));
  const [isVerifyingAuth, setIsVerifyingAuth] = useState<boolean>(!!localStorage.getItem("studysync_auth_token"));

  // App UX parameters
  const [currentStudentId, setCurrentStudentId] = useState<string>("");
  const [activeGroupId, setActiveGroupId] = useState<string | null>("g1");
  const [activeTab, setActiveTab] = useState<TabName>("dashboard");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [syncCounter, setSyncCounter] = useState<number>(0);
  const [notifOpen, setNotifOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Helper definition for user prompts
  const triggerSync = () => setSyncCounter(prev => prev + 1);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 1. Verify Authentication token on startup
  useEffect(() => {
    if (!authToken) {
      setIsVerifyingAuth(false);
      return;
    }

    setIsVerifyingAuth(true);
    fetch("/api/auth/me", {
      headers: { "Authorization": `Bearer ${authToken}` }
    })
      .then(res => {
        if (!res.ok) throw new Error("Invalid or expired session");
        return res.json();
      })
      .then(studentData => {
        setCurrentStudentId(studentData.id);
        setIsVerifyingAuth(false);
        triggerSync();
      })
      .catch(err => {
        console.warn("Authentication failed, flushing stale tokens", err);
        localStorage.removeItem("studysync_auth_token");
        setAuthToken(null);
        setCurrentStudentId("");
        setIsVerifyingAuth(false);
      });
  }, [authToken]);

  // 2. Read entire server state when logged in
  useEffect(() => {
    if (!authToken) {
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    fetch("/api/state", {
      headers: { "Authorization": `Bearer ${authToken}` }
    })
      .then(res => {
        if (!res.ok) throw new Error("Could not contact scheduler backend");
        return res.json();
      })
      .then(data => {
        if (!active) return;
        setStudents(data.students || []);
        setGroups(data.groups || []);
        setLocations(data.locations || []);
        setSessions(data.sessions || []);
        setNotifications(data.notifications || []);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Backend fetch error", err);
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, [syncCounter, authToken]);

  // Authenticated fetch request wrapper
  const authFetch = (url: string, options: RequestInit = {}) => {
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
      ...(authToken ? { "Authorization": `Bearer ${authToken}` } : {})
    };
    return fetch(url, { ...options, headers });
  };

  const handleAuthSuccess = (token: string, student: Student) => {
    localStorage.setItem("studysync_auth_token", token);
    setAuthToken(token);
    setCurrentStudentId(student.id);
    showToast(`Welcome back, ${student.name}!`);
  };

  const handleLogout = () => {
    if (authToken) {
      fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Authorization": `Bearer ${authToken}` }
      }).catch(err => console.error("Error logging out", err));
    }
    localStorage.removeItem("studysync_auth_token");
    setAuthToken(null);
    setCurrentStudentId("");
    showToast("Successfully logged out!");
  };

  const currentStudent = students.find(s => s.id === currentStudentId) || students[0];

  // Global Actions
  const handleUpdatePreference = async (newPref: Student["preferences"]) => {
    if (!currentStudent) return;
    try {
      const res = await authFetch(`/api/students`, {
        method: "POST",
        body: JSON.stringify({
          ...currentStudent,
          preferences: newPref
        })
      });
      if (res.ok) {
        showToast("Personal study preferences updated!");
        triggerSync();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateTimetable = async (action: "add" | "delete" | "bulk", commitment?: any) => {
    if (!currentStudent) return;
    try {
      const bodyPayload = action === "add" 
        ? { action, ...commitment }
        : action === "delete"
        ? { action, commitmentId: commitment.id }
        : { action, timetable: commitment.timetable };

      const res = await authFetch(`/api/students/${currentStudent.id}/timetable`, {
        method: "POST",
        body: JSON.stringify(bodyPayload)
      });
      if (res.ok) {
        showToast(action === "add" ? "Added schedule commitment" : "Timetable updated successfully");
        triggerSync();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateGroup = async (name: string, subject: string) => {
    try {
      const res = await authFetch(`/api/groups`, {
        method: "POST",
        body: JSON.stringify({ name, subject, createdBy: currentStudentId })
      });
      if (res.ok) {
        const created = await res.json();
        setActiveGroupId(created.id);
        showToast(`Registered group: "${name}"`);
        triggerSync();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleJoinGroup = async (code: string) => {
    try {
      const res = await authFetch(`/api/groups/join`, {
        method: "POST",
        body: JSON.stringify({ code, studentId: currentStudentId })
      });
      if (res.ok) {
        const joined = await res.json();
        setActiveGroupId(joined.id);
        showToast(`Successfully enrolled into "${joined.name}"`);
        triggerSync();
      } else {
        const errData = await res.json();
        showToast(`Error: ${errData.error || 'Failed to bind group'}`);
      }
    } catch (err) {
      console.error(err);
      showToast("Error linking. Verify valid format invitation.");
    }
  };

  const handleScheduleFromSlot = async (slot: RecommendedSlot, locationId: string) => {
    try {
      const res = await authFetch(`/api/sessions`, {
        method: "POST",
        body: JSON.stringify({
          groupId: activeGroupId,
          day: slot.day,
          startTime: slot.startTime,
          endTime: slot.endTime,
          locationId,
          writerId: currentStudentId
        })
      });
      if (res.ok) {
        showToast("Study block reserved successfully on calendar!");
        triggerSync();
        setActiveTab("dashboard");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateRSVP = async (sessionId: string, status: "going" | "none") => {
    try {
      const res = await authFetch(`/api/sessions/${sessionId}/rsvp`, {
        method: "POST",
        body: JSON.stringify({ studentId: currentStudentId, status })
      });
      if (res.ok) {
        showToast(status === "going" ? "RSVP updated: Attend" : "RSVP updated: Decline");
        triggerSync();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelSession = async (sessionId: string) => {
    try {
      const res = await authFetch(`/api/sessions/${sessionId}/cancel`, { method: "POST" });
      if (res.ok) {
        showToast("Cancelled designated study hour block");
        triggerSync();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateNotes = async (sessionId: string, notes: string, agenda: string[]) => {
    try {
      const res = await authFetch(`/api/sessions/${sessionId}/notes`, {
        method: "POST",
        body: JSON.stringify({ notes, agenda })
      });
      if (res.ok) {
        showToast("Saved outline changes in shared notes");
        triggerSync();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkNotifRead = async (id: string) => {
    try {
      await authFetch(`/api/notifications/${id}/read`, { method: "POST" });
      triggerSync();
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearNotifs = async () => {
    try {
      await authFetch(`/api/notifications/clear`, {
        method: "POST",
        body: JSON.stringify({ studentId: currentStudentId })
      });
      triggerSync();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateLocationStatus = async (id: string, availability: Location["availability"]) => {
    // Optimistic mock sync update of room booking
    setLocations(prev => prev.map(l => l.id === id ? { ...l, availability } : l));
    showToast(`Campus room availability set to ${availability}`);
  };

  const handleApplyAIGuide = async (notes: string, list: string[]) => {
    // Find active scheduled session for active group, apply notes
    const activeSession = sessions.find(s => s.groupId === activeGroupId && s.status === "scheduled");
    if (activeSession) {
      await handleUpdateNotes(activeSession.id, notes, list);
    } else {
      showToast("Create a scheduled session in Calendar first to apply AI tips!");
    }
  };

  const activeGroup = groups.find(g => g.id === activeGroupId) || null;

  if (isVerifyingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center">
        <Loader2 className="w-10 h-10 text-[#1A237E] animate-spin" />
        <p className="text-xs text-slate-500 font-bold mt-4 tracking-tight">Verifying secure academic credentials...</p>
      </div>
    );
  }

  if (!authToken) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} isLoading={isLoading} />;
  }

  if (isLoading || !currentStudent) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs text-slate-500 font-semibold mt-2.5">Syncing Study overlapping timetables...</p>
      </div>
    );
  }

  // Count unread notifications
  const myNotifications = notifications.filter(n => n.studentId === currentStudentId);
  const unreadCount = myNotifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row font-sans">
      
      {/* SIDEBAR NAVIGATION - DESKTOP */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#1A237E] text-indigo-100 border-r border-[#121856] p-5 shrink-0 justify-between">
        <div className="space-y-6">
          {/* Logo / Header */}
          <div className="flex items-center gap-2.5 pb-4 border-b border-[#2a349c]">
            <div className="bg-[#FFB300] text-[#1A237E] px-2 py-1 rounded-lg font-extrabold text-sm tracking-tight flex items-center justify-center">
              🏫
            </div>
            <div>
              <h1 className="font-extrabold text-white text-sm tracking-tight leading-none">Scheduler</h1>
              <p className="text-[10px] text-indigo-200 pt-0.5 font-medium">Overlaps & Study Pods</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 text-xs font-semibold">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === "dashboard" ? "bg-[#FFB300] text-[#1A237E] shadow-sm font-bold" : "hover:bg-[#121856] text-indigo-150 hover:text-white"
              }`}
            >
              <LayoutDashboard className="w-4.5 h-4.5" /> Study Board (Dashboard)
            </button>

            <button
              onClick={() => setActiveTab("timetable")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === "timetable" ? "bg-[#FFB300] text-[#1A237E] shadow-sm font-bold" : "hover:bg-[#121856] text-indigo-150 hover:text-white"
              }`}
            >
              <Calendar className="w-4.5 h-4.5" /> Weekly Timetable Core
            </button>

            <button
              onClick={() => setActiveTab("groups")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === "groups" ? "bg-[#FFB300] text-[#1A237E] shadow-sm font-bold" : "hover:bg-[#121856] text-indigo-150 hover:text-white"
              }`}
            >
              <Users className="w-4.5 h-4.5" /> StudySync
            </button>

            <button
              onClick={() => setActiveTab("spaces")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === "spaces" ? "bg-[#FFB300] text-[#1A237E] shadow-sm font-bold" : "hover:bg-[#121856] text-indigo-150 hover:text-white"
              }`}
            >
              <Compass className="w-4.5 h-4.5" /> Room Finder Maps
            </button>

            <button
              onClick={() => setActiveTab("ai")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === "ai" ? "bg-[#FFB300] text-[#1A237E] shadow-sm font-bold" : "hover:bg-[#121856] text-indigo-150 hover:text-white"
              }`}
            >
              <Brain className="w-4.5 h-4.5" /> Study Coach AI Prepper
            </button>
          </nav>
        </div>

        {/* Mini user profile overlay at bottom */}
        <div className="pt-4 border-t border-[#2a349c] space-y-3">
          <div className="flex items-center gap-2.5 text-left">
            {currentStudent.avatarUrl ? (
              <img 
                src={currentStudent.avatarUrl} 
                alt={currentStudent.name} 
                className="w-8 h-8 rounded-full border border-indigo-400 bg-indigo-50/50" 
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#121856] text-[#FFB300] flex items-center justify-center font-black text-xs border border-indigo-400 shrink-0">
                {currentStudent.name.charAt(0)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-white truncate leading-tight">{currentStudent.name}</p>
              <p className="text-[9px] text-indigo-200 font-mono truncate">{currentStudent.course}</p>
            </div>
            <span className="text-[10px] bg-[#121856] px-1.5 py-0.5 rounded font-black text-[#FFB300] font-sans shrink-0">Yr{currentStudent.year}</span>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-305 hover:text-white transition-all text-[10px] font-bold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out Session
          </button>
        </div>
      </aside>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#1A237E] text-indigo-200 border-t border-[#121856] flex justify-around p-3 z-40 text-[9px] font-bold">
        <button 
          onClick={() => setActiveTab("dashboard")}
          className={`flex flex-col items-center gap-1 ${activeTab === "dashboard" ? "text-[#FFB300]" : "text-indigo-200/80"}`}
        >
          <LayoutDashboard className="w-4.5 h-4.5" /> Board
        </button>
        <button 
          onClick={() => setActiveTab("timetable")}
          className={`flex flex-col items-center gap-1 ${activeTab === "timetable" ? "text-[#FFB300]" : "text-indigo-200/80"}`}
        >
          <Calendar className="w-4.5 h-4.5" /> Timetable
        </button>
        <button 
          onClick={() => setActiveTab("groups")}
          className={`flex flex-col items-center gap-1 ${activeTab === "groups" ? "text-[#FFB300]" : "text-indigo-200/80"}`}
        >
          <Users className="w-4.5 h-4.5" /> Groups
        </button>
        <button 
          onClick={() => setActiveTab("spaces")}
          className={`flex flex-col items-center gap-1 ${activeTab === "spaces" ? "text-[#FFB300]" : "text-indigo-200/80"}`}
        >
          <Compass className="w-4.5 h-4.5" /> Spaces
        </button>
        <button 
          onClick={() => setActiveTab("ai")}
          className={`flex flex-col items-center gap-1 ${activeTab === "ai" ? "text-[#FFB300]" : "text-indigo-200/80"}`}
        >
          <Brain className="w-4.5 h-4.5" /> AI Prep
        </button>
      </nav>

      {/* MAIN CONTENT CANVAS */}
      <main className="flex-1 min-w-0 overflow-y-auto pb-20 lg:pb-0 relative flex flex-col">
        {/* TOP STATUS HEADER BAR */}
        <header className="bg-white border-b border-slate-200 p-4 shrink-0 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            {/* Show view contextual title */}
            <h2 className="font-extrabold text-slate-800 text-sm tracking-tight lg:text-base capitalize">
              {activeTab === "dashboard" && "Study Board Dashboard"}
              {activeTab === "timetable" && "Timetable Grid & Preferences"}
              {activeTab === "groups" && "StudySync"}
              {activeTab === "spaces" && "Campus Room Finder & Amenities"}
              {activeTab === "ai" && "Interactive Academic Study Coach"}
            </h2>
          </div>

          {/* Quick status controls */}
          <div className="flex items-center gap-3.5 relative">
            
            {/* Authenticated Student label */}
            <div className="hidden md:flex items-center gap-1.5 text-[11px] bg-[#1A237E]/5 border border-[#1A237E]/10 rounded-full px-3.5 py-1.5 font-bold text-[#1A237E]">
              🛡️ Secured Profile: <span className="text-[#FFB300] bg-[#1A237E] font-extrabold px-2 py-0.5 rounded-md font-mono text-[10.5px]">{currentStudent.name}</span>
            </div>

            {/* Notification bell trigger */}
            <div className="relative">
              <button 
                onClick={() => setNotifOpen(!notifOpen)}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-650 transition relative cursor-pointer"
                title="View in-app alerts"
              >
                <Bell className="w-5 h-5 text-[#1A237E]" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-[#FFB300] text-[9px] font-extrabold text-[#1A237E] rounded-full flex items-center justify-center shadow-xs">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Reminders drop-drawer card */}
              <NotificationPanel
                notifications={notifications}
                currentStudentId={currentStudentId}
                onMarkRead={handleMarkNotifRead}
                onClearAll={handleClearNotifs}
                isOpen={notifOpen}
                onClose={() => setNotifOpen(false)}
              />
            </div>

            {/* Header Level Explicit Sign Out */}
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-full transition cursor-pointer"
              title="Sign Out of Session"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* CONTAINER CONTENT WRAPPER */}
        <div className="p-4 lg:p-6 space-y-6 flex-1 bg-slate-50">
          
          {/* TOAST SYSTEM POPUP */}
          {toastMessage && (
            <div className="fixed bottom-16 lg:bottom-6 right-6 bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-xl shadow-lg ring-1 ring-white/10 flex items-center gap-2 z-50 animate-fade-in">
              <Sparkles className="w-4 h-4 text-amber-300" />
              {toastMessage}
            </div>
          )}

          {/* TAB BINDER NAVIGATION BRANCHES */}
          
          {/* TAB 1: DASHBOARD HOME BOARD */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              
              {/* Analytics Insights row */}
              <AnalyticsPanel 
                currentStudent={currentStudent}
                groups={groups}
                sessions={sessions}
              />

              {/* Overlap scheduler widget panel wrapper */}
              <div className="bg-white p-5 border border-slate-100 rounded-2xl shadow-sm">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-3.5 border-b border-slate-50 mb-4 gap-2">
                  <div>
                    <h5 className="font-extrabold text-slate-800 text-sm">Smart Overlap Free-Slot Scheduler</h5>
                    <p className="text-xs text-slate-500 pt-0.5">Select a synced group below to detect available time slots for matching.</p>
                  </div>

                  <div className="flex items-center gap-1.5 min-w-44">
                    <span className="text-[10px] text-slate-400 font-bold uppercase whitespace-nowrap">Group Context:</span>
                    <select
                      className="bg-slate-50 border border-slate-205 rounded-xl text-xs px-2.5 py-1.5 font-bold text-slate-700 outline-none w-full"
                      value={activeGroupId || ""}
                      onChange={(e) => setActiveGroupId(e.target.value || null)}
                    >
                      <option value="">-- No Group Selected --</option>
                      {groups.filter(g => g.members.includes(currentStudentId)).map(g => (
                        <option key={g.id} value={g.id}>{g.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <SchedulingDashboard 
                  activeGroup={activeGroup}
                  students={students}
                  locations={locations}
                  onScheduleSession={handleScheduleFromSlot}
                />
              </div>

              {/* Master Calendar agenda tracker */}
              <div className="bg-white p-5 border border-slate-100 rounded-2xl shadow-sm">
                <div className="pb-3 border-b border-slate-50 mb-4">
                  <h5 className="font-extrabold text-slate-800 text-sm">Session Management Deck</h5>
                  <p className="text-xs text-slate-500 pt-0.5">RSVP to scheduled studies, edit shared checklists, and manage outline checklists.</p>
                </div>

                <SessionCalendar
                  sessions={sessions}
                  groups={groups}
                  locations={locations}
                  students={students}
                  currentStudentId={currentStudentId}
                  onUpdateRSVP={handleUpdateRSVP}
                  onCancelSession={handleCancelSession}
                  onUpdateNotes={handleUpdateNotes}
                />
              </div>

            </div>
          )}

          {/* TAB 2: WEEKLY TIMETABLE PORT */}
          {activeTab === "timetable" && (
            <StudentTimetable
              currentStudent={currentStudent}
              students={students}
              onSwitchStudent={(id) => {
                setCurrentStudentId(id);
                showToast(`Switched workspace identity to ${students.find(s => s.id === id)?.name}`);
              }}
              onUpdateTimetable={handleUpdateTimetable}
              onUpdatePreferences={handleUpdatePreference}
            />
          )}

          {/* TAB 3: GROUP OVERVIEWS */}
          {activeTab === "groups" && (
            <GroupList
              groups={groups}
              students={students}
              currentStudentId={currentStudentId}
              onCreateGroup={handleCreateGroup}
              onJoinGroup={handleJoinGroup}
              onActiveGroupChange={(id) => {
                setActiveGroupId(id);
                showToast(`Set overlap calculations focus to ${groups.find(g => g.id === id)?.name}`);
              }}
              activeGroupId={activeGroupId}
            />
          )}

          {/* TAB 4: ROOM FINDERS */}
          {activeTab === "spaces" && (
            <LocationExplorer 
              locations={locations}
              onUpdateLocationStatus={handleUpdateLocationStatus}
            />
          )}

          {/* TAB 5: AI COACH */}
          {activeTab === "ai" && (
            <div className="space-y-6">
              <div className="bg-white p-5 border border-slate-100 rounded-2xl shadow-sm">
                <div className="pb-3 border-b border-slate-50 mb-4">
                  <h5 className="font-extrabold text-slate-800 text-sm">AI Study Assistant</h5>
                  <p className="text-xs text-slate-500 pt-0.5">Use Gemini AI to instantly generate timed agendas and high-yield review prompts for your session.</p>
                </div>

                <AIPresentationHelper
                  activeSessionSubject={activeGroup ? activeGroup.subject : "Design & Analysis of Algorithms"}
                  onApplyAgendaToActiveSession={handleApplyAIGuide}
                />
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
