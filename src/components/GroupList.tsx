import React, { useState } from "react";
import { Group, Student } from "../types";
import { Users, Plus, Key, Copy, Check, Shield, Circle, UserX } from "lucide-react";

interface GroupListProps {
  groups: Group[];
  students: Student[];
  currentStudentId: string;
  onCreateGroup: (name: string, subject: string) => void;
  onJoinGroup: (code: string) => void;
  onActiveGroupChange: (groupId: string) => void;
  activeGroupId: string | null;
}

export default function GroupList({
  groups,
  students,
  currentStudentId,
  onCreateGroup,
  onJoinGroup,
  onActiveGroupChange,
  activeGroupId
}: GroupListProps) {
  const [groupName, setGroupName] = useState("");
  const [subject, setSubject] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [joinError, setJoinError] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim() || !subject.trim()) return;
    onCreateGroup(groupName, subject);
    setGroupName("");
    setSubject("");
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setJoinError("");
    onJoinGroup(inviteCode.trim());
    setInviteCode("");
  };

  const handleCopyLink = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(code);
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Helper to find student details
  const getStudentInfo = (id: string) => {
    return students.find(s => s.id === id);
  };

  // Filter groups current student belongs to
  const myGroups = groups.filter(g => g.members.includes(currentStudentId));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Sidebar Controls: Create and Join */}
      <div className="space-y-6 lg:col-span-1">
        {/* Create Group */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-150">
            <Plus className="w-5 h-5 text-[#1A237E]" />
            <h4 className="font-bold text-slate-800">Form Study Group</h4>
          </div>

          <form onSubmit={handleCreate} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Group Name</label>
              <input
                type="text"
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#1A237E]"
                placeholder="e.g. Algorithms Study Crew"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Academic Subject</label>
              <input
                type="text"
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#1A237E]"
                placeholder="e.g. Design & Analysis of Algorithms"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#1A237E] hover:bg-[#121856] text-white font-semibold text-xs rounded-xl py-2.5 shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
            >
              Assemble Group
            </button>
          </form>
        </div>

        {/* Join Group */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-150">
            <Key className="w-5 h-5 text-[#1A237E]" />
            <h4 className="font-bold text-slate-800">Join Existing Group</h4>
          </div>

          <form onSubmit={handleJoin} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Enter Group Code</label>
              <input
                type="text"
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#1A237E] font-mono"
                placeholder="e.g., g-algorithms-study-crew-321"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#FFB300] hover:bg-amber-505 text-[#1A237E] font-bold text-xs rounded-xl py-2.5 shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
            >
              Sign into Group
            </button>
          </form>
        </div>
      </div>

      {/* Main Panel: Groups View */}
      <div className="lg:col-span-2 space-y-4">
        <h4 className="font-bold text-slate-800 text-base flex items-center gap-2 px-1">
          <Users className="w-5 h-5 text-[#1A237E]" />
          Active Registrations ({myGroups.length})
        </h4>

        {myGroups.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-200 text-center text-slate-400">
            <Users className="w-10 h-10 mx-auto mb-2 text-slate-350" />
            <p className="text-sm font-semibold text-slate-600">No active study groups</p>
            <p className="text-xs pt-0.5">Form a group or join using a workspace invite code to sync availability.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myGroups.map(group => {
              const isActive = activeGroupId === group.id;
              return (
                <div 
                  key={group.id} 
                  onClick={() => onActiveGroupChange(group.id)}
                  className={`p-5 rounded-2xl border text-left cursor-pointer transition-all relative flex flex-col justify-between h-full ${
                    isActive 
                      ? "border-[#1A237E] bg-[#1A237E]/5 shadow-sm ring-2 ring-[#1A237E]/15" 
                      : "border-slate-200 bg-white hover:border-slate-300 shadow-2xs hover:shadow-sm"
                  }`}
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-1.5 mb-2">
                      <div>
                        <span className="text-[10px] bg-[#1A237E]/5 text-[#1A237E] border border-[#1A237E]/15 font-bold px-2.5 py-0.5 rounded-full">
                          {group.subject}
                        </span>
                        <h5 className="font-bold text-slate-800 text-sm mt-1">{group.name}</h5>
                      </div>
                      
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyLink(group.id);
                        }}
                        className="text-slate-450 hover:text-[#1A237E] p-1.5 rounded-lg hover:bg-slate-100 transition-all pointer-events-auto"
                        title="Copy session invite code"
                      >
                        {copiedId === group.id ? (
                          <Check className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {/* Member Avatars list */}
                    <div className="mt-4 space-y-1.5">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Synced Roster ({group.members.length})</p>
                      <div className="space-y-1">
                        {group.members.map(mId => {
                          const info = getStudentInfo(mId);
                          const isCreator = group.createdBy === mId;
                          
                          return (
                            <div key={mId} className="flex items-center justify-between text-xs py-0.5">
                              <span className="text-slate-700 truncate font-medium max-w-[120px] flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                                {info ? info.name : "Syncing student..."}
                              </span>
                              
                              <div className="flex items-center gap-1">
                                {isCreator && (
                                  <span className="text-[10px] scale-90 leading-none bg-amber-50 text-amber-700 border border-amber-200 font-semibold px-1 py-0.5 rounded flex items-center gap-0.5">
                                    <Shield className="w-2.5 h-2.5" /> Lead
                                  </span>
                                )}
                                <span className="text-[9px] font-mono text-slate-400">Synced</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-400">ID: {group.id.slice(0, 10)}...</span>
                    {isActive ? (
                      <span className="text-xs text-[#1A237E] font-bold flex items-center gap-1">
                        Selected <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 hover:text-[#1A237E] font-medium transition-colors">
                        View Scheduler ↗
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
