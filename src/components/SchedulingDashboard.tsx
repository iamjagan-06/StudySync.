import { useState, useEffect } from "react";
import { Group, Student, RecommendedSlot, Location } from "../types";
import { Cpu, Users, Clock, CalendarDays, Check, Vote, Compass, ChevronRight, AlertCircle, Sparkles } from "lucide-react";

interface SchedulingDashboardProps {
  activeGroup: Group | null;
  students: Student[];
  locations: Location[];
  onScheduleSession: (slot: RecommendedSlot, locationId: string) => void;
}

export default function SchedulingDashboard({
  activeGroup,
  students,
  locations,
  onScheduleSession
}: SchedulingDashboardProps) {
  const [minDuration, setMinDuration] = useState<number>(90);
  const [recommendations, setRecommendations] = useState<RecommendedSlot[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<RecommendedSlot | null>(null);
  const [selectedLocationId, setSelectedLocationId] = useState<string>("");
  const [votes, setVotes] = useState<{ [slotId: string]: string[] }>({}); // slotId -> list of student names
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (!activeGroup) return;
    
    // Simulate loading for overlap calculations (skeletons)
    setIsLoading(true);
    setRecommendations([]);
    
    const timer = setTimeout(() => {
      const token = localStorage.getItem("studysync_auth_token");
      fetch(`/api/groups/${activeGroup.id}/overlaps?minDuration=${minDuration}`, {
        headers: token ? { "Authorization": `Bearer ${token}` } : {}
      })
        .then(res => res.json())
        .then(data => {
          setRecommendations(data);
          setIsLoading(false);
        })
        .catch(err => {
          console.error(err);
          setIsLoading(false);
        });
    }, 600); // 600ms skeleton simulator feel

    return () => clearTimeout(timer);
  }, [activeGroup, minDuration]);

  if (!activeGroup) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-200 text-center text-slate-400">
        <Cpu className="w-10 h-10 mx-auto mb-2 text-[#1A237E]" />
        <p className="text-sm font-semibold text-slate-600">No active group selected</p>
        <p className="text-xs pt-1">Select a group in the 'StudySync' tab to compute custom scheduling vectors.</p>
      </div>
    );
  }

  const handleVote = (slotId: string) => {
    // Simulate voting as the active user
    // We'll pick one random student (or current) to submit vote in the mock
    const currentStudent = students[Math.floor(Math.random() * students.length)];
    const currentName = currentStudent.name;

    setVotes(prev => {
      const currentSlotVotes = prev[slotId] || [];
      if (currentSlotVotes.includes(currentName)) {
        return {
          ...prev,
          [slotId]: currentSlotVotes.filter(n => n !== currentName)
        };
      } else {
        return {
          ...prev,
          [slotId]: [...currentSlotVotes, currentName]
        };
      }
    });
  };

  const mapStudentNames = (ids: string[]) => {
    return ids.map(id => students.find(s => s.id === id)?.name || id);
  };

  const handleConfirmSchedule = (slot: RecommendedSlot) => {
    const locId = selectedLocationId || locations[0]?.id;
    if (!locId) {
      alert("Please select a location");
      return;
    }
    
    onScheduleSession(slot, locId);
    setSuccessMsg(`Successfully confirmed weekly study block! Meet on ${slot.day} in ${locations.find(l => l.id === locId)?.name}`);
    setSelectedSlot(null);
    setSelectedLocationId("");
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Parameter Filter Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-slate-800 text-sm">Overlap Matrix Preferences</h4>
          <p className="text-xs text-slate-500">Fine-tune ranking constraints for {activeGroup.name}</p>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto justify-end">
          <span className="text-xs font-semibold text-slate-600">Minimum Duration:</span>
          <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
            {[90, 120, 180].map(dur => (
              <button
                key={dur}
                onClick={() => setMinDuration(dur)}
                className={`text-xs px-3.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  minDuration === dur 
                    ? "bg-[#1A237E] text-white shadow-xs" 
                    : "text-slate-600 hover:bg-slate-200"
                }`}
              >
                {dur === 90 ? "1.5 hrs" : dur === 120 ? "2 hrs" : "3 hrs"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-4 rounded-xl flex items-center gap-2 animate-fade-in text-sm font-semibold">
          <Check className="w-5 h-5 text-emerald-600" />
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ranked Overlaps List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h5 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 px-1">
              <Cpu className="w-4 h-4 text-[#1A237E]" />
              Calculated Overlapping Windows
            </h5>
            <span className="text-xs text-slate-400 font-mono">Algorithm v1.0 • Weights: 50% Size, 30% Dur, 20% Time</span>
          </div>

          {isLoading ? (
            // Skeletons
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white border border-slate-200 p-4 rounded-2xl animate-pulse space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                  <div className="h-3 bg-slate-100 rounded w-2/3"></div>
                  <div className="h-3 bg-slate-100 rounded w-1/4"></div>
                </div>
              ))}
            </div>
          ) : recommendations.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-200 text-center">
              <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-medium">No overlaps detected for this duration.</p>
              <p className="text-[11px] text-slate-400 pt-0.5">Try selecting a shorter minimum study duration above to find broader fits.</p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {recommendations.slice(0, 5).map((rec, index) => {
                const badgeColor = index === 0 
                  ? "bg-amber-100 text-amber-800 border border-amber-200" 
                  : index === 1 
                  ? "bg-slate-100 text-slate-800 border border-slate-200" 
                  : "bg-indigo-50/50 text-[#1A237E] border border-indigo-100/50";
                  
                const isWinner = index === 0;
                const slotVotes = votes[rec.id] || [];

                return (
                  <div 
                    key={rec.id} 
                    className={`bg-white border p-5 rounded-2xl transition hover:shadow-md flex flex-col justify-between ${
                      isWinner ? "border-[#FFB300] shadow-2xs" : "border-slate-200"
                    }`}
                  >
                    <div>
                      {/* Title row */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] uppercase font-mono tracking-wider font-extrabold px-2.5 py-0.5 rounded-full ${badgeColor}`}>
                            {index === 0 ? "🏆 Peak Recommendation" : `Option #${index + 1}`}
                          </span>
                          
                          <div className="font-bold text-slate-800 text-sm flex items-center gap-1">
                            <CalendarDays className="w-4 h-4 text-slate-400" />
                            {rec.day} @ {rec.startTime} - {rec.endTime}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-xs font-mono font-bold text-[#1A237E]">
                            Score: {rec.score.toFixed(2)}
                          </div>
                        </div>
                      </div>

                      {/* Info descriptors */}
                      <p className="text-xs text-slate-600 leading-relaxed font-sans mt-1">
                        <Sparkles className="w-3.5 h-3.5 inline mr-1 text-amber-500" />
                        <span className="font-semibold text-slate-700">Analytics:</span> {rec.reasoning}
                        {rec.classProximityReason && (
                          <span className="block mt-1 text-[11px] text-[#1A237E] italic bg-[#1A237E]/5 p-2 rounded-lg border border-[#1A237E]/10">
                            💡 {rec.classProximityReason}
                          </span>
                        )}
                      </p>

                      {/* Attending count list */}
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-50 pt-3">
                        <div className="flex items-center gap-1 text-xs font-medium text-slate-500">
                          <Users className="w-4 h-4 text-slate-400" />
                          <span>Attendees ({rec.availableMembers.length}/{rec.totalGroupSize}):</span>
                          <span className="text-slate-800 font-bold truncate max-w-[200px]" title={mapStudentNames(rec.availableMembers).join(", ")}>
                            {mapStudentNames(rec.availableMembers).join(", ")}
                          </span>
                        </div>

                        {/* Voting badge display */}
                        <div className="flex items-center gap-2 font-bold">
                          <button
                            onClick={() => handleVote(rec.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                              slotVotes.length > 0 
                                ? "bg-[#FFB300]/20 text-[#FFB300] hover:bg-[#FFB300]/30" 
                                : "bg-slate-100 text-slate-600 hover:bg-slate-250"
                            }`}
                          >
                            <Vote className="w-3.5 h-3.5" /> 
                            {slotVotes.length > 0 ? `Voted (${slotVotes.length})` : "Vote Slot"}
                          </button>

                          <button
                            onClick={() => setSelectedSlot(rec)}
                            className="bg-[#1A237E] hover:bg-[#121856] text-white font-bold text-xs px-4 py-1.5 rounded-lg transition cursor-pointer"
                          >
                            Book Room
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Show active voters below */}
                    {slotVotes.length > 0 && (
                      <div className="mt-2 bg-slate-50 text-[10px] text-slate-500 px-2 py-1 rounded">
                        👍 Preferred by: {slotVotes.join(", ")}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Instant Scheduler / Booking controls on select */}
        <div className="lg:col-span-1 space-y-4">
          <h5 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 px-1">
            <Compass className="w-4 h-4 text-[#1A237E]" />
            Study Room Planner
          </h5>

          {selectedSlot ? (
            <div className="bg-white p-5 border border-[#1A237E]/30 rounded-2xl shadow-sm space-y-4 animate-fade-in">
              <div className="pb-3 border-b border-slate-100">
                <p className="text-[10px] font-bold text-[#1A237E] uppercase">Selected Target Window</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">{selectedSlot.day}</p>
                <p className="text-xs text-slate-500 font-mono flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {selectedSlot.startTime} - {selectedSlot.endTime} ({selectedSlot.durationMinutes} mins)
                </p>
              </div>

              {/* Location Select */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-600">Choose Study Spot:</label>
                <div className="space-y-2">
                  {locations.map(loc => {
                    const isBooked = loc.availability === "Booked";
                    return (
                      <label 
                        key={loc.id} 
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition select-none ${
                          isBooked ? "opacity-45 cursor-not-allowed bg-slate-100" : ""
                        } ${
                          selectedLocationId === loc.id 
                            ? "border-[#1A237E] bg-[#1A237E]/5" 
                            : "border-slate-200 hover:border-slate-350"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input 
                            type="radio" 
                            name="target-location" 
                            disabled={isBooked}
                            checked={selectedLocationId === loc.id}
                            onChange={() => setSelectedLocationId(loc.id)}
                            className="text-[#1A237E] border-slate-300 focus:ring-[#1A237E] cursor-pointer" 
                          />
                          <div>
                            <p className="text-xs font-bold text-slate-700 flex items-center gap-1">
                              {loc.mapEmoji} {loc.name}
                            </p>
                            <p className="text-[10px] text-slate-400">Cap: {loc.capacity} • {loc.noise}</p>
                          </div>
                        </div>

                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          loc.availability === "Available" 
                            ? "bg-emerald-50 text-emerald-800" 
                            : loc.availability === "Booked" 
                            ? "bg-rose-50 text-rose-800"
                            : "bg-slate-50 text-slate-600"
                        }`}>
                          {loc.availability}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                <button
                  onClick={() => setSelectedSlot(null)}
                  className="border border-slate-200 hover:bg-slate-100 text-xs font-bold rounded-xl py-2.5 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleConfirmSchedule(selectedSlot)}
                  className="bg-[#1A237E] hover:bg-[#121856] text-white text-xs font-bold rounded-xl py-2.5 transition shadow-sm cursor-pointer"
                >
                  Book Session
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 border border-slate-250 rounded-2xl text-center text-slate-400">
              <Clock className="w-8 h-8 text-[#1A237E]/30 mx-auto mb-2 animate-pulse" />
              <p className="text-xs font-bold text-slate-600">Select an Overlap Target</p>
              <p className="text-[11px] pt-1 leading-relaxed">Click "Book Room" beside any computed free-slot window to configure campus reservation details.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
