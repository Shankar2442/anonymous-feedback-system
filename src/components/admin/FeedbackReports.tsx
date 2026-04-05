import { useEffect, useState } from 'react';
import { Feedback, Subject, Term, User } from '../../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../../lib/api';
import { exportToExcel } from '../../lib/exportUtils';
import { Download, Loader2 } from 'lucide-react';

export const FeedbackReports = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [filterTerm, setFilterTerm] = useState('all');
  const [filterSubject, setFilterSubject] = useState('all');
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [feedbackData, subjectData, termData, userData] = await Promise.all([
          api.feedbacks.list(),
          api.subjects.list(),
          api.terms.list(),
          api.users.list(),
        ]);
        setFeedbacks(feedbackData);
        setSubjects(subjectData);
        setTerms(termData);
        setUsers(userData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load feedback reports.');
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, []);

  const filtered = feedbacks.filter(f => {
    const matchTerm = filterTerm === 'all' || f.termId === filterTerm;
    const matchSubject = filterSubject === 'all' || f.subjectId === filterSubject;
    return matchTerm && matchSubject;
  });

  const availableSubjects = filterTerm === 'all'
    ? subjects
    : subjects.filter(s => s.termId === filterTerm);

  const getSubject = (id: string) => subjects.find(s => s.id === id);
  const getFaculty = (id: string) => users.find(u => u.id === id);
  const getTerm = (id: string) => terms.find(t => t.id === id);

  const ratingStars = (r: number) => '★'.repeat(r) + '☆'.repeat(5 - r);

  // Chart data – avg rating per subject in filtered set
  const chartData = availableSubjects.map(s => {
    const subs = filtered.filter(f => f.subjectId === s.id);
    const avg = subs.length > 0 ? parseFloat((subs.reduce((a, f) => a + f.rating, 0) / subs.length).toFixed(1)) : 0;
    return { name: s.code, avgRating: avg, count: subs.length };
  }).filter(d => d.count > 0);

  const handleDelete = async (id: string) => {
    try {
      await api.feedbacks.delete(id);
      setFeedbacks((current) => current.filter((feedback) => feedback.id !== id));
      setSelectedFeedback(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete feedback.');
    }
  };

  const handleExportDetailedFeedback = async () => {
    try {
      setIsExporting(true);
      const data = await api.feedbacks.exportAdmin();
      exportToExcel(data, 'Detailed_Student_Feedback');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export feedback data');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportFacultyPerformance = async () => {
    try {
      setIsExporting(true);
      const data = await api.feedbacks.exportFacultyPerformance();
      exportToExcel(data, 'Faculty_Performance_Report');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export faculty performance');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">{error}</div>}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Feedback Reports</h2>
          <p className="text-sm text-gray-500">View all submitted feedback with student details (HOD only)</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExportDetailedFeedback}
            disabled={isExporting}
            className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 text-sm font-medium"
          >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Export Feedback
          </button>
          <button
            onClick={handleExportFacultyPerformance}
            disabled={isExporting}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 text-sm font-medium"
          >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Export Faculty Performance
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-gray-500 mb-1">Filter by Term</label>
          <select value={filterTerm} onChange={e => { setFilterTerm(e.target.value); setFilterSubject('all'); }}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none">
            <option value="all">All Terms</option>
            {terms.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-xs font-semibold text-gray-500 mb-1">Filter by Subject</label>
          <select value={filterSubject} onChange={e => setFilterSubject(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none">
            <option value="all">All Subjects</option>
            {availableSubjects.map(s => <option key={s.id} value={s.id}>{s.code} – {s.name}</option>)}
          </select>
        </div>
        <div className="flex items-end">
          <div className="bg-indigo-50 text-indigo-700 rounded-lg px-4 py-2 text-sm font-semibold">
            {filtered.length} feedback{filtered.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-800 mb-4">Average Rating by Subject</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="avgRating" name="Avg Rating" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Feedback Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
              <tr>
                {['Student', 'Subject', 'Faculty', 'Term', 'Rating', 'Date', 'Actions'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={7} className="px-5 py-8 text-center text-gray-400 text-sm">Loading feedback reports...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-8 text-center text-gray-400 text-sm">No feedbacks found</td></tr>
              ) : filtered.map(f => {
                const subj = getSubject(f.subjectId);
                const faculty = getFaculty(f.facultyId);
                const term = getTerm(f.termId);
                return (
                  <tr key={f.id} className="hover:bg-gray-50 transition">
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-gray-800 text-sm">{f.studentName}</div>
                      <div className="text-xs text-gray-400">{f.studentEmail}</div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-600">
                      {subj ? <><span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded mr-1">{subj.code}</span>{subj.name}</> : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-600">{faculty?.name || '—'}</td>
                    <td className="px-5 py-3.5 text-xs text-gray-500 max-w-[140px] truncate">{term?.name || '—'}</td>
                    <td className="px-5 py-3.5">
                      <div className="text-yellow-400 text-sm">{ratingStars(f.rating)}</div>
                      <div className="text-xs text-gray-400">{f.rating}/5</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-500">{new Date(f.submittedAt).toLocaleDateString()}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-2">
                        <button onClick={() => setSelectedFeedback(f)} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">View</button>
                        <button onClick={() => void handleDelete(f.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedFeedback && (() => {
        const f = selectedFeedback;
        const subj = getSubject(f.subjectId);
        const faculty = getFaculty(f.facultyId);
        const term = getTerm(f.termId);
        return (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-start mb-5">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Feedback Detail</h3>
                  <p className="text-sm text-gray-500">{new Date(f.submittedAt).toLocaleString()}</p>
                </div>
                <button onClick={() => setSelectedFeedback(null)} className="text-gray-400 hover:text-gray-600">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-xs text-gray-500 font-semibold uppercase mb-1">Student</div>
                    <div className="text-sm font-medium text-gray-800">{f.studentName}</div>
                    <div className="text-xs text-gray-500">{f.studentEmail}</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-xs text-gray-500 font-semibold uppercase mb-1">Rating</div>
                    <div className="text-yellow-400 text-lg">{ratingStars(f.rating)}</div>
                    <div className="text-xs text-gray-500">{f.rating} out of 5</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-xs text-gray-500 font-semibold uppercase mb-1">Subject</div>
                    <div className="text-sm font-medium text-gray-800">{subj?.name || '—'}</div>
                    <div className="text-xs text-gray-500">{subj?.code}</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-xs text-gray-500 font-semibold uppercase mb-1">Faculty</div>
                    <div className="text-sm font-medium text-gray-800">{faculty?.name || '—'}</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 col-span-2">
                    <div className="text-xs text-gray-500 font-semibold uppercase mb-1">Term</div>
                    <div className="text-sm font-medium text-gray-800">{term?.name || '—'}</div>
                  </div>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="text-xs font-semibold text-green-700 uppercase mb-2">👍 What's Good</div>
                  <p className="text-sm text-gray-700">{f.goodPoints || 'No input provided'}</p>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="text-xs font-semibold text-red-700 uppercase mb-2">👎 What Needs Improvement</div>
                  <p className="text-sm text-gray-700">{f.badPoints || 'No input provided'}</p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="text-xs font-semibold text-blue-700 uppercase mb-2">💡 Suggestions</div>
                  <p className="text-sm text-gray-700">{f.suggestions || 'No input provided'}</p>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setSelectedFeedback(null)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm">Close</button>
                <button onClick={() => void handleDelete(f.id)} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium text-sm">Delete</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
