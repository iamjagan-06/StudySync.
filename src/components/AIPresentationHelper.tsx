import { useState } from "react";
import { Sparkles, Brain, Clock, CheckCircle } from "lucide-react";

interface AIPresentationHelperProps {
  onApplyAgendaToActiveSession: (notes: string, list: string[]) => void;
  activeSessionSubject: string;
}

export default function AIPresentationHelper({
  onApplyAgendaToActiveSession,
  activeSessionSubject
}: AIPresentationHelperProps) {
  const [subject, setSubject] = useState(activeSessionSubject || "Design & Analysis of Algorithms");
  const [duration, setDuration] = useState(120);
  const [focus, setFocus] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [applied, setApplied] = useState(false);

  const handleGenerate = async () => {
    if (!subject.trim()) return;
    setLoading(true);
    setApplied(false);
    setOutput("");

    try {
      const token = localStorage.getItem("studysync_auth_token");
      const response = await fetch("/api/ai/agenda", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          subject,
          durationMinutes: duration,
          groupNotes: focus
        })
      });
      const data = await response.json();
      setOutput(data.text || "Could not retrieve guidelines. Please check API key.");
    } catch (err) {
      console.error(err);
      setOutput("An error occurred connecting to the Study Coach Server. Ensure the dev server is active.");
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!output) return;
    
    // Parse the output roughly for agenda checklist items
    // Look for list items like "* task" or "- task" or "1. task"
    const lines = output.split("\n");
    const foundAgenda: string[] = [];
    let processedNotes = `Generated Study Blueprint. Highlights:\n`;

    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith("*") || trimmed.startsWith("-") || /^\d+\./.test(trimmed)) {
        // clean symbol/number
        const cleaned = trimmed.replace(/^[\s*\-\d\.]+\s*/, "");
        if (cleaned && cleaned.length > 5 && foundAgenda.length < 5) {
          foundAgenda.push(cleaned);
        }
      }
    });

    if (foundAgenda.length === 0) {
      foundAgenda.push("Review term glossary", "Run rapid active-recall testing", "Execute timed practice exercises");
    }

    onApplyAgendaToActiveSession(output, foundAgenda);
    setApplied(true);
    setTimeout(() => setApplied(false), 3000);
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs text-left grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Parameter Selection panel */}
      <div className="lg:col-span-1 space-y-4">
        <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm">
          <Brain className="w-5 h-5 text-[#1A237E] animate-pulse" />
          <span>AI Research & Study Deck Prepper</span>
        </div>

        <p className="text-xs text-slate-500 leading-normal">
          Uses Gemini 3.5 Flash to automatically output high-yield objectives, timed break breakdowns, and collaborative peer-quizzing guidelines for your session.
        </p>

        <div className="space-y-3 pt-1">
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Target Subject / Topic</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A237E] font-semibold"
              placeholder="e.g. Design & Analysis of Algorithms"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Duration (Mins)</label>
              <select
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A237E]"
              >
                <option value={60}>60 minutes</option>
                <option value={90}>90 minutes</option>
                <option value={120}>120 minutes</option>
                <option value={180}>180 minutes</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Session Type</label>
              <select className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A237E]">
                <option>Active Recall Prep</option>
                <option>Assignment Co-work</option>
                <option>Silent Practice exam</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Custom goals (Optional)</label>
            <textarea
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              className="w-full h-18 py-2 px-3 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#1A237E]"
              placeholder="e.g. Focus on Master Theorem and trees. Commits tomorrow!"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-[#1A237E] hover:bg-[#121856] disabled:opacity-50 text-white font-bold text-xs py-2.5 shadow-md rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-4.5 h-4.5 text-[#FFB300] fill-current" />
            {loading ? "Coaching..." : "Generate Custom AI Prep Packet"}
          </button>
        </div>
      </div>

      {/* Generated output workspace */}
      <div className="lg:col-span-2 bg-slate-50 p-5 border border-slate-200 rounded-2xl flex flex-col justify-between min-h-[360px]">
        <div className="w-full h-full">
          <p className="text-[10px] uppercase tracking-wider font-mono font-bold text-slate-400 pb-2 border-b border-slate-200 flex items-center justify-between">
            <span>Result Workspace Output</span>
            <span className="text-amber-600 flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> Gemini Powered</span>
          </p>

          <div className="mt-3 overflow-y-auto max-h-[300px] text-xs space-y-3.5 pr-1 text-slate-700 leading-normal select-text">
            {loading ? (
              <div className="space-y-3.5 animate-pulse pt-4">
                <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                <div className="h-3 bg-slate-100 rounded w-full"></div>
                <div className="h-3 bg-slate-100 rounded w-5/6"></div>
                <div className="h-3 bg-slate-100 rounded w-full"></div>
                <div className="h-3 bg-slate-100 rounded w-4/5"></div>
              </div>
            ) : output ? (
              <div className="whitespace-pre-wrap font-sans prose prose-slate">
                {output}
              </div>
            ) : (
              <div className="text-center py-16 text-slate-400 flex flex-col justify-center items-center">
                <Brain className="w-10 h-10 mb-2 text-[#1A237E]/30 animate-bounce" />
                <p className="font-bold text-slate-600 text-xs">Awaiting prep instructions</p>
                <p className="text-[11px] pt-1">Select topics on the left and tap "Generate" to construct custom academic strategies.</p>
              </div>
            )}
          </div>
        </div>

        {output && !loading && (
          <div className="pt-4 border-t border-slate-200 mt-4 flex items-center justify-end gap-2.5">
            <button
              onClick={handleApply}
              className="bg-[#FFB300] hover:bg-amber-500 text-[#1A237E] font-bold text-xs px-4 py-2.5 rounded-lg transition shadow-xs flex items-center gap-1 pointer-events-auto cursor-pointer"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              {applied ? "Applied!" : "Apply Study Guide directly to Notes"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
