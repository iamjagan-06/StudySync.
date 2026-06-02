import React, { useState } from "react";
import { Student, Commitment, DayOfWeek } from "../types";
import { Calendar, Trash2, Plus, Upload, Check, Clock, UserCheck, AlertTriangle } from "lucide-react";

interface StudentTimetableProps {
  currentStudent: Student;
  students: Student[];
  onSwitchStudent: (id: string) => void;
  onUpdateTimetable: (action: "add" | "delete" | "bulk", commitment?: Partial<Commitment> | { timetable: any[] }) => void;
  onUpdatePreferences: (pref: Student["preferences"]) => void;
}

const DAYS: DayOfWeek[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const HOURS = Array.from({ length: 15 }, (_, i) => 7 + i); // 7 AM to 9 PM (starts)

export default function StudentTimetable({
  currentStudent,
  students,
  onSwitchStudent,
  onUpdateTimetable,
  onUpdatePreferences
}: StudentTimetableProps) {
  const [formTitle, setFormTitle] = useState("");
  const [formDay, setFormDay] = useState<DayOfWeek>("Monday");
  const [formStart, setFormStart] = useState("09:00");
  const [formEnd, setFormEnd] = useState("11:00");
  const [formBlocked, setFormBlocked] = useState(false);
  
  const [bulkInput, setBulkInput] = useState("");
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [bulkError, setBulkError] = useState("");
  const [bulkSuccess, setBulkSuccess] = useState(false);

  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    // Validate times
    const startNum = parseInt(formStart.replace(":", ""));
    const endNum = parseInt(formEnd.replace(":", ""));
    if (endNum <= startNum) {
      alert("End time must be after start time");
      return;
    }

    onUpdateTimetable("add", {
      title: formTitle,
      day: formDay,
      startTime: formStart,
      endTime: formEnd,
      isPersonalBlocked: formBlocked,
      isRecurring: true
    });

    setFormTitle("");
    setFormBlocked(false);
  };

  const handleBulkSubmit = () => {
    try {
      setBulkError("");
      setBulkSuccess(false);
      const parsed = JSON.parse(bulkInput);
      if (!Array.isArray(parsed)) {
        throw new Error("Input must be a JSON array of commitments");
      }
      
      // Verify basic fields
      for (const item of parsed) {
        if (!item.title || !item.day || !item.startTime || !item.endTime) {
          throw new Error("Each commitment needs a 'title', 'day', 'startTime' (HH:MM), and 'endTime' (HH:MM)");
        }
      }

      onUpdateTimetable("bulk", { timetable: parsed });
      setBulkSuccess(true);
      setBulkInput("");
      setTimeout(() => setBulkSuccess(false), 3000);
    } catch (err: any) {
      setBulkError(err.message || "Failed to parse JSON. Please check formatting.");
    }
  };

  const handleQuickAddSlot = (day: DayOfWeek, hour: number) => {
    const startStr = `${hour.toString().padStart(2, "0")}:00`;
    const endStr = `${(hour + 1).toString().padStart(2, "0")}:00`;
    
    setFormDay(day);
    setFormStart(startStr);
    setFormEnd(endStr);
    setFormTitle("Study/Class Block");
    
    // Smooth scroll to form
    const formElement = document.getElementById("add-commitment-form");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Helper to find if a slot has a commitment
  const getCommitmentsForSlot = (day: DayOfWeek, hour: number) => {
    return currentStudent.timetable.filter(c => {
      if (c.day !== day) return false;
      const [sh, sm] = c.startTime.split(":").map(Number);
      const [eh, em] = c.endTime.split(":").map(Number);
      const sVal = sh + sm / 60;
      const eVal = eh + em / 60;
      return hour >= sVal && hour < eVal;
    });
  };

  return (
    <div className="space-y-6" id="timetable-editor">
      {/* Simulation Selector Bar */}
      <div className="bg-[#1A237E] p-5 rounded-2xl border border-[#121856] shadow-md text-white flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-[#FFB300] text-[#1A237E] p-2.5 rounded-xl font-extrabold text-sm flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-indigo-200 uppercase tracking-widest font-semibold">Simulated Active Student</p>
            <h3 className="text-lg font-bold flex items-center gap-2">
              {currentStudent.name} <span className="text-xs font-normal bg-[#121856] font-mono px-2 py-0.5 rounded-full text-indigo-100">{currentStudent.course} • Yr {currentStudent.year}</span>
            </h3>
          </div>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <label className="text-xs text-indigo-150 font-medium whitespace-nowrap">Switch User Testing Overlaps:</label>
          <select 
            className="bg-[#121856] text-white border border-[#2a349c] text-sm rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-[#FFB300] outline-none w-full md:w-48 cursor-pointer transition-all"
            value={currentStudent.id}
            onChange={(e) => onSwitchStudent(e.target.value)}
          >
            {students.map(s => (
              <option key={s.id} value={s.id} className="bg-[#1A237E]">
                {s.name} ({s.course.substring(0, 15)}...)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#1A237E]" />
            <h4 className="font-bold text-slate-800">Weekly Calendar Grid & Timetable</h4>
          </div>
          <p className="text-xs text-slate-500">Click any cell to quick-fill commitment form</p>
        </div>

        {/* Calendar Grid Container */}
        <div className="overflow-x-auto rounded-xl border border-slate-100">
          <div className="min-w-[800px] grid grid-cols-8 bg-slate-50 text-slate-700">
            {/* Header Column */}
            <div className="p-3 border-r border-b border-slate-100 font-semibold text-xs text-slate-400 text-center">
              Time
            </div>
            {DAYS.map(day => (
              <div key={day} className="p-3 border-b border-r border-slate-100 font-semibold text-center text-xs">
                {day}
              </div>
            ))}

            {/* Timetable Rows */}
            {HOURS.map(hour => {
              const displayTime = `${hour.toString().padStart(2, "0")}:00`;
              return (
                <div key={hour} className="contents">
                  {/* Hour Label */}
                  <div className="p-3 border-r border-b border-slate-100 text-center text-xs font-mono text-slate-400 bg-white flex items-center justify-center">
                    {displayTime}
                  </div>

                  {/* Day Slots */}
                  {DAYS.map(day => {
                    const commits = getCommitmentsForSlot(day, hour);
                    const isBusy = commits.length > 0;
                    
                    return (
                      <div 
                        key={day} 
                        onClick={() => handleQuickAddSlot(day, hour)}
                        className={`p-1.5 min-h-[50px] border-r border-b border-slate-100 cursor-pointer hover:bg-[#1A237E]/5 transition-all relative ${
                          isBusy ? "" : "bg-white"
                        }`}
                      >
                        {commits.map(commit => {
                          const isBlocked = commit.isPersonalBlocked;
                          return (
                            <div
                              key={commit.id}
                              className={`text-[10px] leading-tight p-1.5 rounded-lg shadow-2xs font-medium truncate h-full flex flex-col justify-between ${
                                isBlocked 
                                  ? "bg-amber-50 text-amber-800 border-l-3 border-amber-500" 
                                  : "bg-indigo-50 text-indigo-900 border-l-3 border-[#1A237E]"
                              }`}
                              title={`${commit.title} (${commit.startTime} - ${commit.endTime})`}
                            >
                              <div className="truncate font-bold">{commit.title}</div>
                              <div className="text-[9px] font-mono opacity-85 flex items-center gap-0.5">
                                <Clock className="w-2.5 h-2.5 inline" /> {commit.startTime}-{commit.endTime}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Manual Add Form */}
        <div id="add-commitment-form" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-150">
            <Plus className="w-5 h-5 text-[#1A237E]" />
            <h4 className="font-bold text-slate-800">Add Schedule Commitment</h4>
          </div>

          <form onSubmit={handleAddManual} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Commitment Title / Subject Name</label>
              <input
                type="text"
                className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-[#1A237E] outline-none"
                placeholder="e.g. Algorithms Lecture or Part-time Job"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Day</label>
                <select
                  className="w-full text-sm border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:ring-2 focus:ring-[#1A237E]"
                  value={formDay}
                  onChange={(e) => setFormDay(e.target.value as DayOfWeek)}
                >
                  {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Start Time</label>
                <input
                  type="time"
                  step="1800"
                  className="w-full text-sm border border-slate-200 rounded-xl p-2 focus:ring-2 focus:ring-[#1A237E] outline-none"
                  value={formStart}
                  onChange={(e) => setFormStart(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">End Time</label>
                <input
                  type="time"
                  step="1800"
                  className="w-full text-sm border border-slate-200 rounded-xl p-2 focus:ring-2 focus:ring-[#1A237E] outline-none"
                  value={formEnd}
                  onChange={(e) => setFormEnd(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-2 py-1">
              <input
                type="checkbox"
                id="isBlocked"
                className="w-4 h-4 text-[#1A237E] rounded-md border-slate-300"
                checked={formBlocked}
                onChange={(e) => setFormBlocked(e.target.checked)}
              />
              <label htmlFor="isBlocked" className="text-xs font-medium text-slate-700 select-none">
                Mark as blocked personal time (commute, gym, work shift)
              </label>
            </div>

            <button
              type="submit"
              className="w-full bg-[#1A237E] hover:bg-[#121856] transition-all text-white text-sm font-semibold rounded-xl py-3 shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add to Timetable
            </button>
          </form>
        </div>

        {/* Existing Commitments List & Preferences */}
        <div className="space-y-6">
          {/* Preferences Subpanel */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="font-bold text-slate-800 text-sm">Study Time Preferences</h4>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Target Session</label>
                <select
                  className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white"
                  value={currentStudent.preferences.preferredDurationMin}
                  onChange={(e) => onUpdatePreferences({
                    ...currentStudent.preferences,
                    preferredDurationMin: Number(e.target.value)
                  })}
                >
                  <option value={90}>1.5 Hours</option>
                  <option value={120}>2 Hours</option>
                  <option value={180}>3 Hours</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Best Hours</label>
                <select
                  className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white"
                  value={currentStudent.preferences.preferredStudyTime}
                  onChange={(e) => onUpdatePreferences({
                    ...currentStudent.preferences,
                    preferredStudyTime: e.target.value as "morning" | "afternoon" | "evening" | "any"
                  })}
                >
                  <option value="any">Flexible</option>
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Study Noise</label>
                <select
                  className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white"
                  value={currentStudent.preferences.noisePreference}
                  onChange={(e) => onUpdatePreferences({
                    ...currentStudent.preferences,
                    noisePreference: e.target.value as "silent" | "moderate" | "collaborative"
                  })}
                >
                  <option value="silent">Silent Study</option>
                  <option value="moderate">Moderate</option>
                  <option value="collaborative">Collaborative</option>
                </select>
              </div>
            </div>
          </div>

          {/* List panel */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-800 text-sm">Commitment Roster ({currentStudent.timetable.length})</h4>
              <button 
                onClick={() => setShowBulkUpload(!showBulkUpload)} 
                className="text-[#1A237E] hover:text-[#121856] text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" /> CSV/JSON Bulk Import
              </button>
            </div>

            {showBulkUpload && (
              <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-200 space-y-2 animate-fade-in">
                <p className="text-[11px] text-slate-500">Paste an array of JSON objects representing classes / shifts:</p>
                <textarea
                  className="w-full h-24 font-mono text-xs p-2 rounded-lg border border-slate-200 bg-white"
                  placeholder='[{"title":"Class ABC","day":"Monday","startTime":"12:30","endTime":"14:00"}]'
                  value={bulkInput}
                  onChange={(e) => setBulkInput(e.target.value)}
                />
                <div className="flex justify-between items-center">
                  <button
                    onClick={handleBulkSubmit}
                    className="bg-[#1A237E] text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-[#121856] cursor-pointer"
                  >
                    Submit Bulk Import
                  </button>
                  {bulkSuccess && <span className="text-emerald-600 text-xs font-semibold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Success</span>}
                  {bulkError && <span className="text-rose-600 text-[10px] max-w-[200px] leading-tight font-semibold flex items-center gap-1"><AlertTriangle className="w-4 h-4 flex-shrink-0" /> {bulkError}</span>}
                </div>
              </div>
            )}

            <div className="max-h-52 overflow-y-auto space-y-2.5 pr-1">
              {currentStudent.timetable.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">Your calendar is completely free! Add some commitments above.</p>
              ) : (
                currentStudent.timetable.map(commit => (
                  <div key={commit.id} className="flex justify-between items-center p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50">
                    <div className="min-w-0 pr-3">
                      <p className="text-xs font-bold text-slate-700 truncate">{commit.title}</p>
                      <p className="text-[10px] text-slate-500 font-mono">
                        {commit.day} • {commit.startTime} - {commit.endTime} 
                        {commit.isPersonalBlocked && <span className="ml-2 text-amber-600 font-serif font-bold text-[9px] bg-amber-50 px-1.5 py-0.5 rounded">BLOCKED</span>}
                      </p>
                    </div>
                    <button
                      onClick={() => onUpdateTimetable("delete", { id: commit.id })}
                      className="text-slate-400 hover:text-rose-600 p-1.5 hover:bg-white rounded-lg transition-all"
                      title="Delete commitment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
