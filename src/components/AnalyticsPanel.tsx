import { Student, Group, Session } from "../types";
import { TrendingUp, Flame, Star, Award, BookOpen, BarChart2 } from "lucide-react";

interface AnalyticsPanelProps {
  currentStudent: Student;
  groups: Group[];
  sessions: Session[];
}

export default function AnalyticsPanel({
  currentStudent,
  groups,
  sessions
}: AnalyticsPanelProps) {
  // Let's compute study stats
  // 1. Weekly hours computed by totaling current user commitments (all classes + study sessions)
  const scheduledClassHours = currentStudent.timetable
    .filter(c => !c.isPersonalBlocked)
    .reduce((acc, c) => {
      const [sh, sm] = c.startTime.split(":").map(Number);
      const [eh, em] = c.endTime.split(":").map(Number);
      return acc + ((eh + em / 60) - (sh + sm / 60));
    }, 0);

  // Completed study sessions for this student
  const myCompletedSessions = sessions.filter(s => 
    s.status === "completed" && s.attendees.includes(currentStudent.id)
  );

  const myGroupIds = groups.filter(g => g.members.includes(currentStudent.id)).map(g => g.id);
  const myTotalSessions = sessions.filter(s => myGroupIds.includes(s.groupId));

  const totalStudyDurationHrs = myCompletedSessions.reduce((acc, s) => {
    const [sh, sm] = s.scheduledTime.startTime.split(":").map(Number);
    const [eh, em] = s.scheduledTime.endTime.split(":").map(Number);
    return acc + ((eh + em / 60) - (sh + sm / 60));
  }, 0);

  // Dynamic attendance rate calculation
  const totalMySessionsCount = myTotalSessions.length;
  const attendedCount = myTotalSessions.filter(s => s.attendees.includes(currentStudent.id)).length;
  const attendanceRate = totalMySessionsCount > 0 
    ? Math.round((attendedCount / totalMySessionsCount) * 100) 
    : 100;

  // Let's seed static subject hours for breakdown display
  const subjectHours = [
    { subject: "Algorithms", hours: Math.max(4, scheduledClassHours / 2), color: "#1A237E" },
    { subject: "Systems Eng", hours: 3.5, color: "#FFB300" },
    { subject: "Gym & Self-care", hours: 5.0, color: "#64748B" },
    { subject: "Data/Agile Review", hours: 2.0, color: "#0F172A" }
  ];

  const totalHrsBreakdown = subjectHours.reduce((sum, h) => sum + h.hours, 0);

  // SVG Donut calculation helpers
  let cumulativePercent = 0;
  const donutSlices = subjectHours.map(s => {
    const percent = s.hours / totalHrsBreakdown;
    const startPercent = cumulativePercent;
    cumulativePercent += percent;
    
    // Draw sector angles
    const x1 = Math.cos(2 * Math.PI * startPercent);
    const y1 = Math.sin(2 * Math.PI * startPercent);
    const x2 = Math.cos(2 * Math.PI * cumulativePercent);
    const y2 = Math.sin(2 * Math.PI * cumulativePercent);
    
    const largeArcFlag = percent > 0.5 ? 1 : 0;
    
    // Path formula for donut piece
    const pathData = [
      `M ${x1 * 40} ${y1 * 40}`,
      `A 40 40 0 ${largeArcFlag} 1 ${x2 * 40} ${y2 * 40}`,
    ].join(" ");

    return {
      ...s,
      percent: Math.round(percent * 100),
      pathData,
      color: s.color
    };
  });

  return (
    <div className="space-y-6 text-left">
      {/* Overview Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Study Hours Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Weekly Class Hours</p>
            <h4 className="text-xl font-bold text-slate-800 pt-1">
              {(scheduledClassHours).toFixed(1)} hrs
            </h4>
            <span className="text-[10px] text-emerald-600 font-medium">Synced from timetable</span>
          </div>
          <div className="p-3 bg-[#1A237E]/5 text-[#1A237E] rounded-xl border border-[#1A237E]/5">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        {/* Study completed Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Completed Sessions</p>
            <h4 className="text-xl font-bold text-slate-800 pt-1">
              {myCompletedSessions.length} sessions
            </h4>
            <span className="text-[10px] text-[#1A237E] font-medium">{totalStudyDurationHrs.toFixed(1)} hrs studied</span>
          </div>
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl">
            <Award className="w-5 h-5" />
          </div>
        </div>

        {/* Attendance Rate */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Group Attendance</p>
            <h4 className="text-xl font-bold text-slate-800 pt-1">
              {attendanceRate}%
            </h4>
            <span className="text-[10px] text-slate-500 font-medium">{attendedCount} in {totalMySessionsCount} blocks</span>
          </div>
          <div className="p-3 bg-[#FFB300]/10 text-[#FFB300] rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Active Streak */}
        <div className="bg-[#FFFBEB] p-5 rounded-2xl border border-amber-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] text-amber-700 uppercase font-bold tracking-wider">Active Study Streak</p>
            <h4 className="text-xl font-bold text-amber-900 pt-1 flex items-center gap-1">
              <Flame className="w-5 h-5 text-amber-500 fill-current animate-bounce" />
              12 Days
            </h4>
            <span className="text-[10px] text-amber-600 font-bold">Top 5% in year-level!</span>
          </div>
          <div className="p-3 bg-[#FFB300] text-[#1A237E] rounded-xl">
            <Star className="w-5 h-5 fill-current" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Bar chart - study engagement */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
            <BarChart2 className="w-5 h-5 text-[#1A237E]" />
            <h5 className="font-bold text-slate-800 text-sm">Engagement Level by Weekday</h5>
          </div>

          <div className="space-y-4 pt-2">
            {[
              { day: "Monday", hrs: 4.5, max: 6.0 },
              { day: "Tuesday", hrs: 3.5, max: 6.0 },
              { day: "Wednesday", hrs: 5.0, max: 6.0 },
              { day: "Thursday", hrs: 2.0, max: 6.0 },
              { day: "Friday", hrs: 3.0, max: 6.0 },
              { day: "Saturday", hrs: 1.5, max: 6.0 },
              { day: "Sunday", hrs: 2.5, max: 6.0 }
            ].map(row => (
              <div key={row.day} className="space-y-1 text-xs">
                <div className="flex justify-between items-center text-slate-700 font-medium">
                  <span>{row.day}</span>
                  <span className="font-mono font-bold text-[#1A237E]">{row.hrs.toFixed(1)} hrs</span>
                </div>
                {/* Visual bar */}
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-[#1A237E] h-full rounded-full transition-all duration-500"
                    style={{ width: `${(row.hrs / row.max) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Donut chart - subject breakdown */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
            <BookOpen className="w-5 h-5 text-[#1A237E]" />
            <h5 className="font-bold text-slate-800 text-sm">Course Subject-wise Breakdown</h5>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-4 pt-10">
            {/* SVG Donut Circle */}
            <div className="flex justify-center relative">
              <svg width="150" height="150" viewBox="-50 -50 100 100" className="rotate-[-90deg]">
                {donutSlices.map((slice, i) => (
                  <path
                    key={i}
                    d={slice.pathData}
                    fill="none"
                    stroke={slice.color}
                    strokeWidth="12"
                    strokeLinecap="round"
                    className="hover:opacity-80 transition"
                  />
                ))}
              </svg>
              {/* Abs center label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
                <span className="text-xl font-extrabold text-slate-800">{totalHrsBreakdown.toFixed(0)}</span>
                <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Total Hours</span>
              </div>
            </div>

            {/* Legend label */}
            <div className="space-y-2.5">
              {donutSlices.map((slice, i) => (
                <div key={i} className="flex items-center justify-between text-xs font-sans">
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-3 h-3 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: slice.color }}
                    ></span>
                    <span className="text-slate-600 font-semibold truncate max-w-[120px]">{slice.subject}</span>
                  </div>
                  <span className="font-mono text-slate-400 text-[11px]">
                    {slice.hours}h ({slice.percent}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
