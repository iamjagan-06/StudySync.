import { useState, useEffect } from "react";
import { Session, Group, Location, Student } from "../types";
import { Calendar, Clock, MapPin, Check, X, AlertCircle, Edit, ListTodo, Plus, Trash2, ArrowRight } from "lucide-react";

interface SessionCalendarProps {
  sessions: Session[];
  groups: Group[];
  locations: Location[];
  students: Student[];
  currentStudentId: string;
  onUpdateRSVP: (sessionId: string, status: "going" | "none") => void;
  onCancelSession: (sessionId: string) => void;
  onUpdateNotes: (sessionId: string, notes: string, agenda: string[]) => void;
}

export default function SessionCalendar({
  sessions,
  groups,
  locations,
  students,
  currentStudentId,
  onUpdateRSVP,
  onCancelSession,
  onUpdateNotes
}: SessionCalendarProps) {
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notesDraft, setNotesDraft] = useState("");
  const [agendaDraft, setAgendaDraft] = useState<string[]>([]);
  const [newAgendaItem, setNewAgendaItem] = useState("");
  const [timeRemaining, setTimeRemaining] = useState("");

  const futureSessions = sessions
    .filter(s => s.status === "scheduled")
    .sort((a, b) => {
      // Small sorting map helper for weekdays
      const dayMap: { [key: string]: number } = { Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6, Sunday: 7 };
      return (dayMap[a.scheduledTime.day] || 0) - (dayMap[b.scheduledTime.day] || 0);
    });

  const nextSession = futureSessions[0];

  // Live countdown timer update
  useEffect(() => {
    if (!nextSession) {
      setTimeRemaining("No upcoming studies");
      return;
    }

    const interval = setInterval(() => {
      // Simulate beautiful relative time countdown
      // Day check
      const currentDay = new Date().toLocaleDateString("en-US", { weekday: "long" });
      if (currentDay === nextSession.scheduledTime.day) {
        setTimeRemaining(`Today at ${nextSession.scheduledTime.startTime}!`);
      } else {
        setTimeRemaining(`On ${nextSession.scheduledTime.day} (Weekly Slot)`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [nextSession]);

  const handleOpenSession = (session: Session) => {
    setActiveSession(session);
    setNotesDraft(session.notes);
    setAgendaDraft([...session.agenda]);
    setIsEditingNotes(false);
  };

  const handleSaveNotes = () => {
    if (!activeSession) return;
    onUpdateNotes(activeSession.id, notesDraft, agendaDraft);
    setIsEditingNotes(false);
    
    // In-place local sync
    setActiveSession(prev => prev ? { ...prev, notes: notesDraft, agenda: agendaDraft } : null);
  };

  const handleAddAgendaItem = () => {
    if (!newAgendaItem.trim()) return;
    setAgendaDraft(prev => [...prev, newAgendaItem.trim()]);
    setNewAgendaItem("");
  };

  const handleRemoveAgendaItem = (idx: number) => {
    setAgendaDraft(prev => prev.filter((_, i) => i !== idx));
  };

  const getGroupName = (groupId: string) => {
    return groups.find(g => g.id === groupId)?.name || "Academic Group";
  };

  const getSubjectName = (groupId: string) => {
    return groups.find(g => g.id === groupId)?.subject || "Subject Course";
  };

  const getLocationName = (locId: string) => {
    return locations.find(l => l.id === locId)?.name || "Campus Desk";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Sessions list */}
      <div className="lg:col-span-1 space-y-4">
        {/* Next Session Countdown Panel */}
        <div className="bg-gradient-to-br from-[#1A237E] to-[#121856] p-5 rounded-2xl text-white shadow-sm space-y-2.5">
          <p className="text-[10px] text-amber-200 font-bold uppercase tracking-widest">Next Study Block countdown</p>
          {nextSession ? (
            <div>
              <h5 className="text-sm font-bold truncate">{getGroupName(nextSession.groupId)}</h5>
              <p className="text-sm text-[#FFB300] font-bold flex items-center gap-1 mt-1 font-mono">
                <Clock className="w-4 h-4 text-[#FFB300]" />
                {timeRemaining}
              </p>
              <p className="text-[10px] text-slate-200 mt-0.5">Meet at: {getLocationName(nextSession.locationId)}</p>
            </div>
          ) : (
            <p className="text-xs text-slate-200">No scheduled study session on the syllabus yet!</p>
          )}
        </div>

        {/* List scroll */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-slate-800 font-bold text-sm px-1">
            <Calendar className="w-4 h-4 text-[#1A237E]" />
            <h6>Scheduled Study Calendar ({futureSessions.length})</h6>
          </div>

          <div className="max-h-[340px] overflow-y-auto space-y-3 pr-1">
            {futureSessions.length === 0 ? (
              <div className="bg-white p-8 text-center text-slate-400 border border-slate-200 rounded-2xl shadow-xs">
                <AlertCircle className="w-6 h-6 mx-auto mb-1.5 text-slate-300" />
                <p className="text-xs leading-normal">Your Study Board is blank. Coordinate a computed overlap free slot to place an event.</p>
              </div>
            ) : (
              futureSessions.map(session => {
                const isSelected = activeSession?.id === session.id;
                const isGoing = session.attendees.includes(currentStudentId);

                return (
                  <div
                    key={session.id}
                    onClick={() => handleOpenSession(session)}
                    className={`p-4 rounded-xl border text-left cursor-pointer transition ${
                      isSelected 
                        ? "border-[#1A237E] bg-[#1A237E]/5 shadow-xs" 
                        : "border-slate-200 bg-white hover:border-slate-350"
                    }`}
                  >
                    <div>
                      <span className="text-[9px] uppercase font-mono bg-[#1A237E]/5 text-[#1A237E] border border-[#1A237E]/10 px-2 py-0.5 rounded font-extrabold">
                        {getSubjectName(session.groupId)}
                      </span>
                      <h6 className="font-bold text-xs text-slate-800 truncate mt-1.5 font-sans">
                        {getGroupName(session.groupId)}
                      </h6>
                      
                      <div className="mt-2.5 space-y-1 text-[11px] text-slate-500 font-mono">
                        <p className="flex items-center gap-1.5 font-bold text-slate-700">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" /> {session.scheduledTime.day} @ {session.scheduledTime.startTime} - {session.scheduledTime.endTime}
                        </p>
                        <p className="flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" /> {getLocationName(session.locationId)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-400">{session.attendees.length} attending</span>
                      
                      {isGoing ? (
                        <span className="text-emerald-700 font-bold flex items-center gap-0.5 bg-emerald-100 px-2 py-0.5 rounded scale-90">
                          Going <Check className="w-3 h-3" />
                        </span>
                      ) : (
                        <span className="text-[#1A237E] font-bold flex items-center gap-0.5 bg-[#FFB300]/15 px-2 py-0.5 rounded scale-90">
                          Pending RSVPs
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Interactive Deck Card Details and Co-author Notes */}
      <div className="lg:col-span-2">
        {activeSession ? (
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-5 animate-fade-in text-left">
            {/* Header info */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-150">
              <div>
                <span className="text-[10px] font-mono bg-[#1A237E]/5 text-[#1A237E] px-2.5 py-0.5 rounded-full font-bold border border-[#1A237E]/10">
                  {getSubjectName(activeSession.groupId)}
                </span>
                <h4 className="font-bold text-slate-800 text-base mt-2">{getGroupName(activeSession.groupId)}</h4>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-500 text-xs mt-1.5">
                  <span className="flex items-center gap-1 font-semibold text-slate-700">
                    <Calendar className="w-4 h-4 text-[#1A237E]" /> {activeSession.scheduledTime.day} @ {activeSession.scheduledTime.startTime}
                  </span>
                  <span className="flex items-center gap-1 truncate">
                    <MapPin className="w-4 h-4 text-[#1A237E]" /> {getLocationName(activeSession.locationId)}
                  </span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-2">
                {activeSession.attendees.includes(currentStudentId) ? (
                  <button
                    onClick={() => {
                      onUpdateRSVP(activeSession.id, "none");
                      setActiveSession(prev => prev ? { ...prev, attendees: prev.attendees.filter(id => id !== currentStudentId) } : null);
                    }}
                    className="border border-rose-200 hover:bg-rose-50 text-rose-700 text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Decline RSVP
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      onUpdateRSVP(activeSession.id, "going");
                      setActiveSession(prev => prev ? { ...prev, attendees: [...prev.attendees, currentStudentId] } : null);
                    }}
                    className="bg-[#1A237E] hover:bg-[#121856] text-white text-xs font-bold px-3.5 py-1.5 shadow-sm rounded-xl transition flex items-center gap-0.5 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Affirm Attend
                  </button>
                )}

                <button
                  onClick={() => {
                    if (confirm("Cancel this weekly scheduled session?")) {
                      onCancelSession(activeSession.id);
                      setActiveSession(null);
                    }
                  }}
                  className="bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-400 hover:text-rose-600 p-1.5 rounded-lg transition cursor-pointer"
                  title="Force cancel session"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Attendance Roster list */}
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Co-workers Going ({activeSession.attendees.length})</p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {activeSession.attendees.map(mId => {
                  const studentObj = students.find(s => s.id === mId);
                  return (
                    <span key={mId} className="bg-slate-50 text-[11px] text-slate-600 border border-slate-250 px-2.5 py-1 rounded-full font-medium shadow-2xs">
                      👨‍🎓 {studentObj ? studentObj.name : "Alumnus Student"}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Note & Agenda Workspace Area */}
            <div className="bg-slate-50 p-4 border border-slate-200 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <ListTodo className="w-4 h-4 text-[#1A237E]" />
                  <span className="font-bold text-slate-700 text-sm">Interactive Shared Agenda Deck</span>
                </div>
                {!isEditingNotes ? (
                  <button
                    onClick={() => setIsEditingNotes(true)}
                    className="text-[#1A237E] hover:text-[#121856] text-xs font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" /> Edit Agenda
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsEditingNotes(false)}
                      className="text-slate-500 hover:text-slate-600 text-xs font-bold px-2 py-1 cursor-pointer"
                    >
                      Reset
                    </button>
                    <button
                      onClick={handleSaveNotes}
                      className="bg-[#1A237E] text-white text-xs font-bold px-3.5 py-1.5 rounded-lg hover:bg-[#121856] cursor-pointer"
                    >
                      Save Workspace
                    </button>
                  </div>
                )}
              </div>

              {isEditingNotes ? (
                <div className="space-y-4 font-sans text-xs animate-fade-in">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Collaborative Notes & Briefing instructions</label>
                    <textarea
                      className="w-full h-24 p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1A237E] outline-none"
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Add preparation guidelines or notes..."
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Checklist Topics</label>
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          className="flex-1 text-xs border border-slate-200 bg-white rounded-lg px-2.5 p-2 outline-none focus:ring-2 focus:ring-[#1A237E]"
                          placeholder="e.g. Discuss Chapter 5 questions"
                          value={newAgendaItem}
                          onChange={(e) => setNewAgendaItem(e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={handleAddAgendaItem}
                          className="bg-[#1A237E] hover:bg-[#121856] text-white font-bold p-2 px-3.5 rounded-lg text-xs cursor-pointer"
                        >
                          Append
                        </button>
                      </div>

                      <div className="space-y-1 bg-white p-2 rounded-lg border border-slate-250 max-h-32 overflow-y-auto">
                        {agendaDraft.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs py-1 px-1.5 hover:bg-slate-50 rounded">
                            <span className="truncate">{item}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveAgendaItem(idx)}
                              className="text-rose-500 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="text-xs text-slate-600 leading-relaxed bg-white border border-slate-200 rounded-xl p-3">
                    <p className="font-semibold text-slate-400 text-[9px] uppercase tracking-wider mb-1">Preparatory Instructions</p>
                    {activeSession.notes}
                  </div>

                  <div className="space-y-2">
                    <p className="font-semibold text-slate-400 text-[9px] uppercase tracking-wider">Scheduled Syllabus Checklists</p>
                    {activeSession.agenda.length === 0 ? (
                      <p className="text-[11px] text-slate-400 italic">No syllabus checklists mapped yet. Click Edit Agenda to append.</p>
                    ) : (
                      <div className="space-y-1 px-1">
                        {activeSession.agenda.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-xs text-slate-600 py-0.5">
                            <ArrowRight className="w-3 h-3 text-[#FFB300] flex-shrink-0 font-extrabold" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 rounded-2xl border border-slate-250 text-center text-slate-400 h-full flex flex-col justify-center items-center">
            <Calendar className="w-10 h-10 mb-2 text-[#1A237E]/30 animate-pulse" />
            <p className="text-sm font-bold text-slate-600">Select Study Block</p>
            <p className="text-xs max-w-sm pt-0.5 leading-relaxed text-slate-500">Choose an upcoming scheduled block from the list on the left to configure RSVPs, checklists, and editable study guides.</p>
          </div>
        )}
      </div>
    </div>
  );
}
