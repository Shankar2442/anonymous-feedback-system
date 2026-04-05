import { useEffect, useState } from 'react';
import { Navbar } from './Navbar';
import { api } from '../lib/api';
import { Subject, Feedback, Term } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#6366f1', '#8b5cf6'];

export const FacultyDashboard = () => {
  const [mySubjects, setMySubjects] = useState<Subject[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'subjects' | 'analytics'>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await api.dashboards.faculty();
        setMySubjects(data.subjects);
        setFeedbacks(data.feedbacks);
        setTerms(data.terms);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load faculty dashboard.');
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, []);

  const getTermName = (id: string) => terms.find(t => t.id === id)?.name || '—';

  const getSubjectFeedbacks = (subjectId: string) => feedbacks.filter(f => f.subjectId === subjectId);

  const getAvgRating = (subjectId: string) => {
    const subs = getSubjectFeedbacks(subjectId);
    if (subs.length === 0) return 0;
    return parseFloat((subs.reduce((a, f) => a + f.rating, 0) / subs.length).toFixed(1));
  };

  // Overall stats
  const totalFeedbacks = feedbacks.length;
  const overallAvg = totalFeedbacks > 0
    ? parseFloat((feedbacks.reduce((a, f) => a + f.rating, 0) / totalFeedbacks).toFixed(1))
    : 0;

  // Rating distribution for selected subject or overall
  const getRatingDist = (fbs: Feedback[]) => {
    return [1, 2, 3, 4, 5].map(r => ({
      name: `${r} Star${r > 1 ? 's' : ''}`,
      value: fbs.filter(f => f.rating === r).length,
    }));
  };

  // Subject-wise chart data
  const subjectChartData = mySubjects.map(s => ({
    name: s.code,
    avgRating: getAvgRating(s.id),
    count: getSubjectFeedbacks(s.id).length,
  }));

  const activeFbs = selectedSubject ? getSubjectFeedbacks(selectedSubject.id) : feedbacks;
  const ratingDist = getRatingDist(activeFbs);

  const tabs = [
    { id: 'overview', label: '📊 Overview' },
    { id: 'subjects', label: '📚 My Subjects' },
    { id: 'analytics', label: '📈 Analytics' },
  ] as const;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar title="Faculty Dashboard" subtitle="Your feedback analytics" />
        <div className="max-w-6xl mx-auto px-4 py-12 text-gray-500">Loading faculty analytics...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="Faculty Dashboard" subtitle="Your feedback analytics" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>}

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'My Subjects', value: mySubjects.length, color: 'bg-blue-50 text-blue-600', icon: '📚' },
            { label: 'Total Feedback', value: totalFeedbacks, color: 'bg-indigo-50 text-indigo-600', icon: '💬' },
            { label: 'Avg. Rating', value: overallAvg || '—', color: 'bg-yellow-50 text-yellow-600', icon: '⭐' },
            {
              label: 'Performance',
              value: overallAvg >= 4 ? 'Excellent' : overallAvg >= 3 ? 'Good' : overallAvg > 0 ? 'Needs Work' : '—',
              color: overallAvg >= 4 ? 'bg-green-50 text-green-600' : overallAvg >= 3 ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600',
              icon: overallAvg >= 4 ? '🏆' : overallAvg >= 3 ? '👍' : '📋',
            },
          ].map(c => (
            <div key={c.label} className={`${c.color} rounded-xl p-5 flex flex-col items-center text-center`}>
              <span className="text-3xl mb-2">{c.icon}</span>
              <span className="text-2xl font-bold">{c.value}</span>
              <span className="text-xs font-medium mt-1 opacity-80">{c.label}</span>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white border border-gray-200 rounded-xl mb-6 overflow-x-auto">
          <nav className="flex min-w-max">
            {tabs.map((tab, i) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 text-sm font-semibold transition border-b-2 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600 bg-indigo-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                } ${i === 0 ? 'rounded-tl-xl' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-base font-semibold text-gray-800 mb-4">Average Rating by Subject</h3>
              {subjectChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={subjectChartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="avgRating" name="Avg Rating" fill="#6366f1" radius={[4, 4, 0, 0] as [number,number,number,number]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No feedback data yet</div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-base font-semibold text-gray-800 mb-4">Overall Rating Distribution</h3>
              {totalFeedbacks > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={ratingDist.filter(d => d.value > 0)} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`}>
                      {ratingDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No feedback data yet</div>
              )}
            </div>
          </div>
        )}

        {/* Subjects Tab */}
        {activeTab === 'subjects' && (
          <div className="space-y-4">
            {mySubjects.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
                <div className="text-4xl mb-2">📚</div>
                <p>No subjects assigned to you yet. Contact admin.</p>
              </div>
            ) : mySubjects.map(s => {
              const subs = getSubjectFeedbacks(s.id);
              const avg = getAvgRating(s.id);
              return (
                <div key={s.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">{s.code}</span>
                        <span className="font-semibold text-gray-800">{s.name}</span>
                      </div>
                      <div className="text-sm text-gray-500">{s.department} · {getTermName(s.termId)}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-800">{avg || '—'}</div>
                      <div className="text-yellow-400 text-sm">{'★'.repeat(Math.round(avg))}{'☆'.repeat(5 - Math.round(avg))}</div>
                      <div className="text-xs text-gray-400">{subs.length} feedback{subs.length !== 1 ? 's' : ''}</div>
                    </div>
                  </div>

                  {subs.length > 0 && (
                    <div>
                      <div className="border-t border-gray-100 pt-4 mt-2">
                        <h4 className="text-sm font-semibold text-gray-600 mb-3">Recent Feedback (Anonymous)</h4>
                        <div className="space-y-3 max-h-56 overflow-y-auto">
                          {subs.slice(-3).reverse().map(f => (
                            <div key={f.id} className="bg-gray-50 rounded-lg p-3 text-sm">
                              <div className="flex items-center justify-between mb-2">
                                <div className="text-yellow-400">{'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}</div>
                                <span className="text-xs text-gray-400">{new Date(f.submittedAt).toLocaleDateString()}</span>
                              </div>
                              {f.goodPoints && <p className="text-green-700 text-xs mb-1"><strong>👍</strong> {f.goodPoints}</p>}
                              {f.badPoints && <p className="text-red-600 text-xs mb-1"><strong>👎</strong> {f.badPoints}</p>}
                              {f.suggestions && <p className="text-blue-600 text-xs"><strong>💡</strong> {f.suggestions}</p>}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <label className="text-sm font-semibold text-gray-600 mr-3">Filter by Subject:</label>
              <select
                value={selectedSubject?.id || ''}
                onChange={e => setSelectedSubject(mySubjects.find(s => s.id === e.target.value) || null)}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="">All Subjects</option>
                {mySubjects.map(s => <option key={s.id} value={s.id}>{s.code} – {s.name}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-base font-semibold text-gray-800 mb-4">Rating Distribution</h3>
                {activeFbs.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={ratingDist} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="value" name="Count" fill="#10b981" radius={[4, 4, 0, 0] as [number,number,number,number]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No feedback data</div>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-base font-semibold text-gray-800 mb-4">Feedback Summary</h3>
                {activeFbs.length > 0 ? (
                  <div className="space-y-4">
                    {[1, 2, 3, 4, 5].reverse().map(r => {
                      const count = activeFbs.filter(f => f.rating === r).length;
                      const pct = ((count / activeFbs.length) * 100).toFixed(0);
                      return (
                        <div key={r} className="flex items-center gap-3">
                          <span className="text-sm w-16 text-gray-600">{r} Star{r > 1 ? 's' : ''}</span>
                          <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                            <div className="h-full bg-yellow-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-sm text-gray-600 w-16 text-right">{count} ({pct}%)</span>
                        </div>
                      );
                    })}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Overall Average</span>
                        <span className="font-bold text-gray-800">
                          {activeFbs.length > 0 ? (activeFbs.reduce((a, f) => a + f.rating, 0) / activeFbs.length).toFixed(2) : '—'} / 5.00
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No feedback data</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
