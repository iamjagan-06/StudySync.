import { AppNotification } from "../types";
import { Bell, Trash2, CheckCircle2, Clock, Info, ShieldAlert } from "lucide-react";

interface NotificationPanelProps {
  notifications: AppNotification[];
  currentStudentId: string;
  onMarkRead: (id: string) => void;
  onClearAll: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationPanel({
  notifications,
  currentStudentId,
  onMarkRead,
  onClearAll,
  isOpen,
  onClose
}: NotificationPanelProps) {
  // Filter for current recipient
  const myNotifs = notifications.filter(n => n.studentId === currentStudentId);
  const unreadCount = myNotifs.filter(n => !n.isRead).length;

  if (!isOpen) return null;

  return (
    <div className="absolute right-0 top-14 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden animate-fade-in text-left">
      {/* Title */}
      <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm">
          <Bell className="w-4 h-4 text-[#1A237E]" />
          <span>Notification Desk</span>
          {unreadCount > 0 && (
            <span className="bg-[#FFB300] text-[#1A237E] font-bold text-[10px] px-2 rounded-full leading-relaxed">
              {unreadCount} new
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {myNotifs.length > 0 && (
            <button
              onClick={onClearAll}
              className="text-slate-400 hover:text-rose-600 transition p-1"
              title="Clear all alerts"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xs font-bold leading-none">
            ×
          </button>
        </div>
      </div>

      {/* List content */}
      <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
        {myNotifs.length === 0 ? (
          <p className="p-8 text-xs text-slate-400 text-center">No alerts in your syllabus list</p>
        ) : (
          myNotifs.map(n => {
            const getIcon = () => {
              if (n.type === "success") return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
              if (n.type === "warning") return <ShieldAlert className="w-4 h-4 text-rose-500" />;
              if (n.type === "session") return <Clock className="w-4 h-4 text-[#1A237E]" />;
              return <Info className="w-4 h-4 text-blue-500" />;
            };

            const notifDate = new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            return (
              <div 
                key={n.id} 
                onClick={() => onMarkRead(n.id)}
                className={`p-3.5 hover:bg-slate-50/50 cursor-pointer transition relative flex gap-2.5 items-start ${
                  !n.isRead ? "bg-[#1A237E]/5" : ""
                }`}
              >
                {!n.isRead && (
                  <span className="absolute left-1.5 top-5 w-1.5 h-1.5 bg-[#1A237E] rounded-full"></span>
                )}
                
                <div className="mt-0.5">{getIcon()}</div>
                
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-bold text-slate-800 leading-normal truncate ${!n.isRead ? "font-extrabold text-[#1A237E]" : ""}`}>
                    {n.title}
                  </p>
                  <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">{n.message}</p>
                  <span className="text-[8px] font-mono text-slate-400 block mt-1">{notifDate}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
