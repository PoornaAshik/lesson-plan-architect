import React, { useMemo, useState, useEffect } from 'react';
import {useSearchParams} from 'react-router-dom';
import jsPDF from 'jspdf';
import { BookOpen, Plus, X, Trash } from 'lucide-react';

type Subject = 'All Subjects' | 'Science' | 'Math' | 'English' | 'Social Studies';

interface MaterialItem {
  subject: Exclude<Subject, 'All Subjects'>;
  title: string;
  link: string;
}

type RecentActivity =
  | {
      type: 'material';
      subject: string;
      title: string;
      timestamp: string;
    }
  | {
      type: 'material_deleted';
      subject: string;
      title: string;
      timestamp: string;
    };

type ActivityReport = {
  stats: {
    totalLessons: number;
    totalMaterials: number;
    totalQuizzes: number;
    mostUsedSubject: string;
  };
  lessons: any[];
  activities: RecentActivity[];
};

const SUBJECT_OPTIONS: Subject[] = ['All Subjects', 'Science', 'Math', 'English', 'Social Studies'];

const INITIAL_MATERIALS: MaterialItem[] = [
  { subject: 'Science', title: 'Earth Science Lab Guides', link: 'https://example.com/earth-science-labs' },
  { subject: 'Math', title: 'Algebra Practice Worksheets', link: 'https://example.com/algebra-practice' },
  { subject: 'English', title: 'Literary Devices Anchor Charts', link: 'https://example.com/lit-devices' },
  { subject: 'Social Studies', title: 'World History Primary Sources', link: 'https://example.com/history-sources' },
  { subject: 'Science', title: 'Physics Simulations (Forces & Motion)', link: 'https://example.com/physics-sims' },
  { subject: 'Math', title: 'Geometry Proof Templates', link: 'https://example.com/geometry-proofs' },
];

const badgeColors: Record<string, string> = {
  Science: 'bg-green-50 text-green-700 border-green-100',
  Math: 'bg-blue-50 text-blue-700 border-blue-100',
  English: 'bg-purple-50 text-purple-700 border-purple-100',
  'Social Studies': 'bg-amber-50 text-amber-700 border-amber-100',
};

const Materials: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [subject, setSubject] = useState<Subject>('All Subjects');
  const [materials, setMaterials] = useState<MaterialItem[]>(() => {
    try {
      const saved = localStorage.getItem('materials');
      if (saved) {
        return JSON.parse(saved) as MaterialItem[];
      }
    } catch (e) {
      console.error('Failed to parse materials from localStorage', e);
    }
    return INITIAL_MATERIALS;
  });
  const [showFormFor, setShowFormFor] = useState<MaterialItem['subject'] | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newLink, setNewLink] = useState('');

  useEffect(() => {
    localStorage.setItem('materials', JSON.stringify(materials));
  }, [materials]);

  const filtered = useMemo(() => {
    if (subject === 'All Subjects') return materials;
    return materials.filter((item) => item.subject === subject);
  }, [subject, materials]);

  useEffect(() => {
    const qp = searchParams.get('subject');
    if (!qp) return;
    const match = SUBJECT_OPTIONS.find((s) => s.toLowerCase() === qp.toLowerCase());
    if (match) {
      setSubject(match);
    }
  }, [searchParams]);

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

  const handleAddMaterial = (subj: MaterialItem['subject']) => {
    if (!newTitle.trim() || !newLink.trim()) return;
    if (!newLink.startsWith('http')) return;

    const newMaterial: MaterialItem = {
      subject: subj,
      title: newTitle.trim(),
      link: newLink.trim(),
    };

    setMaterials((prev) => [...prev, newMaterial]);

    const recent: RecentActivity[] = JSON.parse(localStorage.getItem('recentActivity') || '[]');
    const updatedRecent: RecentActivity[] = [
      {
        type: 'material',
        subject: subj,
        title: newMaterial.title,
        timestamp: new Date().toISOString(),
      },
      ...recent,
    ];
    localStorage.setItem('recentActivity', JSON.stringify(updatedRecent));

    setNewTitle('');
    setNewLink('');
    setShowFormFor(null);
  };

  const handleDeleteMaterial = (subj: MaterialItem['subject'], title: string) => {
    setMaterials((prev) => prev.filter((m) => !(m.subject === subj && m.title === title)));

    const recent: RecentActivity[] = JSON.parse(localStorage.getItem('recentActivity') || '[]');
    const updatedRecent: RecentActivity[] = [
      {
        type: 'material_deleted',
        subject: subj,
        title,
        timestamp: new Date().toISOString(),
      },
      ...recent,
    ];
    localStorage.setItem('recentActivity', JSON.stringify(updatedRecent));
  };

  const generateActivityReportData = (): ActivityReport => {
    const activities = safeParse<RecentActivity[]>('recentActivity', []);
    const materialsLS = safeParse<MaterialItem[]>('materials', materials);
    const lessonsLS = safeParse<any[]>('lessons', safeParse<any[]>('lesson_history', []));
    const quizzesLS = safeParse<any[]>('quizzes', []);

    const subjectCounts: Record<string, number> = {};
    activities.forEach((a) => {
      if (a.subject) {
        subjectCounts[a.subject] = (subjectCounts[a.subject] || 0) + 1;
      }
    });
    materialsLS.forEach((m) => {
      subjectCounts[m.subject] = (subjectCounts[m.subject] || 0) + 1;
    });
    const mostUsedSubject = Object.entries(subjectCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    return {
      stats: {
        totalLessons: lessonsLS.length,
        totalMaterials: materialsLS.length,
        totalQuizzes: quizzesLS.length,
        mostUsedSubject,
      },
      lessons: lessonsLS,
      activities,
    };
  };

  const addWrappedText = (doc: jsPDF, text: string, x: number, y: number, maxWidth: number, lineHeight: number): number => {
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

  const generatePDF = (report: ActivityReport) => {
    const doc = new jsPDF();
    const margin = 14;
    const lineHeight = 8;
    const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
    let y = 20;

    doc.setFontSize(18);
    y = addWrappedText(doc, 'Teacher Activity Summary', margin, y, maxWidth, lineHeight);

    doc.setFontSize(10);
    y = addWrappedText(doc, `Date: ${new Date().toLocaleString()}`, margin, y, maxWidth, lineHeight);
    y += lineHeight * 0.5;

    doc.setFontSize(12);
    y = addWrappedText(doc, 'Stats', margin, y, maxWidth, lineHeight);
    doc.setFontSize(11);
    y = addWrappedText(doc, `Total lessons generated: ${report.stats.totalLessons}`, margin + 4, y, maxWidth, lineHeight);
    y = addWrappedText(doc, `Total materials added: ${report.stats.totalMaterials}`, margin + 4, y, maxWidth, lineHeight);
    y = addWrappedText(doc, `Total quizzes created: ${report.stats.totalQuizzes}`, margin + 4, y, maxWidth, lineHeight);
    y = addWrappedText(doc, `Most used subject: ${report.stats.mostUsedSubject}`, margin + 4, y, maxWidth, lineHeight);
    y += lineHeight * 0.5;

    doc.setFontSize(12);
    y = addWrappedText(doc, 'Recent Activities', margin, y, maxWidth, lineHeight);
    doc.setFontSize(10);
    report.activities.slice(0, 10).forEach((act, idx) => {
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

    doc.save('teacher-activity-summary.pdf');
  };

  const handleExportReport = () => {
    const report = generateActivityReportData();
    generatePDF(report);
  };

  const subjectsToRender: MaterialItem['subject'][] =
    subject === 'All Subjects'
      ? ['Science', 'Math', 'English', 'Social Studies']
      : [subject];

  return (
    <div className="min-h-screen bg-slate-50 p-8 lg:p-12">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-start justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <BookOpen size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900">Teaching Materials Library</h1>
              <p className="text-slate-500">Curated educational resources by subject</p>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700 block mb-2">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as Subject)}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white shadow-sm focus:ring-2 focus:ring-indigo-500 text-sm"
            >
              {SUBJECT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <div className="mt-3">
              <button
                onClick={handleExportReport}
                className="px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 shadow-sm"
              >
                Export Activity Report
              </button>
            </div>
          </div>
        </div>

        {subjectsToRender.map((subj) => (
          <div key={subj} className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-800">{subj}</h2>
              <button
                onClick={() => setShowFormFor(subj)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700"
              >
                <Plus size={16} /> Add Link
              </button>
            </div>

            {showFormFor === subj && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-slate-800">Add New Resource</h3>
                  <button onClick={() => setShowFormFor(null)}>
                    <X size={18} />
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Resource Title"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="px-4 py-2 border rounded-xl"
                  />
                  <input
                    type="url"
                    placeholder="https://example.com"
                    value={newLink}
                    onChange={(e) => setNewLink(e.target.value)}
                    className="px-4 py-2 border rounded-xl"
                  />
                </div>

                <div className="mt-4">
                  <button
                    onClick={() => handleAddMaterial(subj)}
                    className="px-5 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700"
                  >
                    Save Resource
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filtered
                .filter((item) => item.subject === subj)
                .map((item) => (
                  <div
                    key={`${item.subject}-${item.title}`}
                    className="relative bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col gap-3"
                  >
                    <button
                      onClick={() => handleDeleteMaterial(item.subject, item.title)}
                      className="absolute top-3 right-3 text-slate-300 hover:text-red-500 transition-colors"
                      title="Delete material"
                    >
                      <Trash size={16} />
                    </button>
                    <span
                      className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full border ${
                        badgeColors[item.subject] ?? 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {item.subject}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 font-semibold text-sm hover:text-indigo-700"
                    >
                      Open resource ↗
                    </a>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Materials;