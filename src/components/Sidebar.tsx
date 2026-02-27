import React, {useEffect, useMemo, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import { HistoryItem } from '../types';
import { Clock, ChevronRight, Trash2, PlusCircle, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';
import jsPDF from 'jspdf';

interface SidebarProps {
  history: HistoryItem[];
  onSelectItem: (item: HistoryItem) => void;
  onClearHistory: () => void;
  onNewLesson: () => void;
  activeId?: string;
  subjectFilter: string;
  onSubjectFilterChange: (value: string) => void;
}

type MaterialActivity = {
  type: 'material';
  subject: string;
  title: string;
  timestamp: string;
};

type UserProfile = {
  name: string;
  email: string;
  role: string;
};

const Sidebar: React.FC<SidebarProps> = ({ 
  history, 
  onSelectItem, 
  onClearHistory, 
  onNewLesson,
  activeId,
  subjectFilter,
  onSubjectFilterChange
}) => {
  const navigate = useNavigate();
  const [materialActivity, setMaterialActivity] = useState<MaterialActivity[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const savedCurrent = localStorage.getItem('currentUser');
      if (savedCurrent) return JSON.parse(savedCurrent) as UserProfile;
      const saved = localStorage.getItem('user_profile');
      if (saved) return JSON.parse(saved) as UserProfile;
    } catch (e) {
      console.error('Failed to parse user profile', e);
    }
    return {
      name: 'Jane Doe',
      email: 'jane.doe@example.com',
      role: 'Premium Educator',
    };
  });

  const goToSubject = (subject: string) => {
    if (!subject) return;
    navigate(`/materials?subject=${encodeURIComponent(subject)}`);
  };

  useEffect(() => {
    try {
      const parsed: MaterialActivity[] = JSON.parse(localStorage.getItem('recentActivity') || '[]');
      setMaterialActivity(parsed);
    } catch (e) {
      console.error('Failed to load recentActivity', e);
      setMaterialActivity([]);
    }
  }, []);

  const safeParse = <T,>(key: string, fallback: T): T => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch (e) {
      console.error(`Failed to parse ${key}`, e);
      return fallback;
    }
  };

  const mostUsedSubject = (lessons: any[], materials: any[], activities: MaterialActivity[]) => {
    const counts: Record<string, number> = {};
    const bump = (subj?: string) => {
      if (!subj) return;
      counts[subj] = (counts[subj] || 0) + 1;
    };
    lessons.forEach((l: any) => bump(l?.request?.subject ?? l?.subject));
    materials.forEach((m: any) => bump(m?.subject));
    activities.forEach((a) => bump(a.subject));
    const winner = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return winner?.[0] ?? 'N/A';
  };

  const truncate = (text: string, max = 200) => {
    if (!text) return '';
    return text.length > max ? `${text.slice(0, max)}…` : text;
  };

  const addWrappedText = (doc: jsPDF, text: string, x: number, y: number, maxWidth: number, lineHeight: number) => {
    const lines = doc.splitTextToSize(text, maxWidth) as string[];
    lines.forEach((line) => {
      if (y > doc.internal.pageSize.getHeight() - 20) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, x, y);
      y += lineHeight;
    });
    return y;
  };

  const generateUserActivityReport = () => {
    const lessons = safeParse<any[]>('lessons', safeParse<any[]>('lesson_history', []));
    const materialsLS = safeParse<any[]>('materials', []);
    const activities = safeParse<MaterialActivity[]>('recentActivity', []);
    const quizzes = safeParse<any[]>('quizzes', []);

    const report = {
      user: userProfile,
      stats: {
        totalLessons: lessons.length,
        totalMaterials: materialsLS.length,
        totalQuizzes: quizzes.length,
        mostUsedSubject: mostUsedSubject(lessons, materialsLS, activities),
      },
      lessons,
      activities,
    };

    const doc = new jsPDF();
    const margin = 14;
    const lineHeight = 8;
    const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
    let y = 20;

    doc.setFontSize(16);
    y = addWrappedText(doc, 'Teacher Activity Summary', margin, y, maxWidth, lineHeight);

    doc.setFontSize(10);
    y = addWrappedText(doc, `Teacher: ${report.user.name}`, margin, y, maxWidth, lineHeight);
    y = addWrappedText(doc, `Email: ${report.user.email}`, margin, y, maxWidth, lineHeight);
    y = addWrappedText(doc, `Role: ${report.user.role}`, margin, y, maxWidth, lineHeight);
    y = addWrappedText(doc, `Date: ${new Date().toLocaleString()}`, margin, y, maxWidth, lineHeight);
    y += lineHeight * 0.5;

    doc.setFontSize(12);
    y = addWrappedText(doc, 'Summary Stats', margin, y, maxWidth, lineHeight);
    doc.setFontSize(10);
    y = addWrappedText(doc, `Total Lessons: ${report.stats.totalLessons}`, margin + 4, y, maxWidth, lineHeight);
    y = addWrappedText(doc, `Total Materials: ${report.stats.totalMaterials}`, margin + 4, y, maxWidth, lineHeight);
    y = addWrappedText(doc, `Total Quizzes: ${report.stats.totalQuizzes}`, margin + 4, y, maxWidth, lineHeight);
    y = addWrappedText(doc, `Most Used Subject: ${report.stats.mostUsedSubject}`, margin + 4, y, maxWidth, lineHeight);
    y += lineHeight * 0.5;

    doc.setFontSize(12);
    y = addWrappedText(doc, 'Lessons Summary', margin, y, maxWidth, lineHeight);
    doc.setFontSize(10);
    lessons.slice(0, 10).forEach((lesson, idx) => {
      const subj = lesson?.request?.subject ?? lesson?.subject ?? 'Unknown Subject';
      const topic = lesson?.request?.topic ?? lesson?.topic ?? 'Untitled Topic';
      const overview = truncate(
        lesson?.response?.concept_explanation ?? lesson?.concept_explanation ?? lesson?.overview ?? ''
      );
      const line = `${idx + 1}. [${subj}] ${topic}`;
      y = addWrappedText(doc, line, margin + 4, y, maxWidth, lineHeight);
      if (overview) {
        y = addWrappedText(doc, `   ${overview}`, margin + 8, y, maxWidth, lineHeight);
      }
    });
    y += lineHeight * 0.5;

    doc.setFontSize(12);
    y = addWrappedText(doc, 'Recent Activity', margin, y, maxWidth, lineHeight);
    doc.setFontSize(10);
    activities.slice(0, 10).forEach((act, idx) => {
      const label = act.type === 'material_deleted' ? 'Deleted material' : 'Added material';
      const line = `${idx + 1}. ${label} - ${act.title} [${act.subject}] (${new Date(act.timestamp).toLocaleString()})`;
      y = addWrappedText(doc, line, margin + 4, y, maxWidth, lineHeight);
    });

    if (y > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(9);
    addWrappedText(doc, 'Generated by Lesson Architect', margin, Math.max(y + lineHeight, 280), maxWidth, lineHeight);

    doc.save('teacher-activity-report.pdf');
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/');
  };

  const recentQuizzes = history
    .slice(0, 6)
    .map((item) => ({
      id: item.id,
      subject: item.request.subject,
      topic: item.request.topic,
      quiz: item.response.assessment_quiz,
      timestamp: item.timestamp,
    }));

  const quizPreview = (quiz: string) => {
    if (!quiz) return 'No quiz available';
    const firstLine = quiz
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)[0];
    const cleaned = firstLine?.replace(/^[-•\d\.\s]+/, '') ?? quiz;
    return cleaned.length > 120 ? `${cleaned.slice(0, 117)}...` : cleaned;
  };

  return (
    <aside className="w-80 h-screen bg-white border-r border-slate-100 flex flex-col shrink-0 sticky top-0 overflow-hidden">
      <div className="p-6 border-bottom border-slate-50">
        <button
          onClick={onNewLesson}
          className="w-full py-3 px-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
        >
          <PlusCircle size={18} />
          New Lesson Plan
        </button>

        <Link
          to="/materials"
          className="mt-3 w-full inline-flex items-center justify-between px-4 py-3 bg-white border border-slate-200 hover:border-indigo-200 hover:shadow-sm text-slate-700 rounded-xl font-semibold text-sm transition-all"
        >
          <span className="flex items-center gap-2">
            <BookOpen size={16} className="text-indigo-500" />
            Materials Library
          </span>
          <ChevronRight size={14} className="text-slate-300" />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2 custom-scrollbar">
        <div className="px-2 py-4 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Clock size={14} />
            Recent Activity
          </h3>
          {history.length > 0 && (
            <button 
              onClick={onClearHistory}
              className="text-slate-400 hover:text-red-500 transition-colors"
              title="Clear History"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>

        <div className="px-2 pb-4">
          <input
            type="text"
            value={subjectFilter}
            onChange={(e) => onSubjectFilterChange(e.target.value)}
            placeholder="Filter by subject"
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
          />
        </div>

        {history.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-slate-400 text-sm italic">No previous plans yet</p>
          </div>
        ) : (
          history.map((item) => (
            <motion.button
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => onSelectItem(item)}
              className={`w-full text-left p-4 rounded-2xl transition-all group relative ${
                activeId === item.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                  : 'hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div className="flex flex-col gap-1">
                <span className={`text-sm font-bold truncate ${activeId === item.id ? 'text-white' : 'text-slate-900'}`}>
                  {item.request.topic}
                </span>
                <div className="flex items-center gap-2 text-[10px] opacity-70">
                  <span className="uppercase font-bold tracking-tighter">{item.request.grade}</span>
                  <span>•</span>
                  <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                </div>
              </div>
              <ChevronRight 
                size={14} 
                className={`absolute right-4 top-1/2 -translate-y-1/2 transition-transform ${
                  activeId === item.id ? 'text-white' : 'text-slate-300 group-hover:translate-x-1'
                }`} 
              />
            </motion.button>
          ))
        )}

        {materialActivity.length > 0 && (
          <div className="mt-4 px-2 space-y-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Recent Materials</h4>
            {materialActivity.map((activity, idx) => (
              <div
                key={`${activity.timestamp}-${idx}`}
                className="p-3 rounded-2xl bg-indigo-50/40 border border-indigo-100 text-sm text-slate-800"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                  <button
                    type="button"
                    onClick={() => goToSubject(activity.subject)}
                    className="font-semibold uppercase tracking-tight text-left hover:text-indigo-600"
                  >
                    {activity.subject}
                  </button>
                  <span>{new Date(activity.timestamp).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-indigo-600" aria-hidden>📚</span>
                  <span className="font-semibold">Added material: {activity.title}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="px-4 py-4 border-t border-slate-50 space-y-3">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Recent Quizzes</h3>
          <span className="text-[10px] text-slate-400">{recentQuizzes.length}</span>
        </div>
        {recentQuizzes.length === 0 ? (
          <p className="text-slate-400 text-xs px-2">No quizzes yet</p>
        ) : (
          recentQuizzes.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-2xl bg-slate-50 border border-slate-100"
            >
              <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                <button
                  type="button"
                  onClick={() => goToSubject(item.subject)}
                  className="font-semibold uppercase tracking-tight text-left hover:text-indigo-600"
                >
                  {item.subject}
                </button>
                <span>{new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</span>
              </div>
              <p className="text-sm font-semibold text-slate-800 truncate" title={item.topic}>{item.topic}</p>
              <p className="text-xs text-slate-600 mt-1 line-clamp-2" title={item.quiz}>{quizPreview(item.quiz)}</p>
            </div>
          ))
        )}
      </div>

      <div className="p-6 border-t border-slate-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
            {userProfile.name?.[0] ?? 'T'}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-slate-900">{userProfile.name}</span>
            <span className="text-[10px] text-slate-400 font-medium">{userProfile.role}</span>
            <span className="text-[10px] text-slate-400">{userProfile.email}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={generateUserActivityReport}
          className="mt-4 w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-sm transition-all shadow-sm"
        >
          Export Teacher Activity Report
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
