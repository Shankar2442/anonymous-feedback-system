import { useEffect, useState } from 'react';
import { Subject, Term, User } from '../../types';
import { api } from '../../lib/api';
import { DEPARTMENTS } from '../../lib/constants';

const emptyForm = { name: '', code: '', termId: '', facultyId: '', department: '' };

export const SubjectManagement = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);
  const [faculties, setFaculties] = useState<User[]>([]);
  const [filterTerm, setFilterTerm] = useState('all');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [subjectData, termData, userData] = await Promise.all([
          api.subjects.list(),
          api.terms.list(),
          api.users.list(),
        ]);
        setSubjects(subjectData);
        setTerms(termData);
        setFaculties(userData.filter((user) => user.role === 'faculty'));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load subjects.');
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, []);

  const filtered = subjects.filter(s => {
    const matchTerm = filterTerm === 'all' || s.termId === filterTerm;
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.code.toLowerCase().includes(search.toLowerCase());
    return matchTerm && matchSearch;
  });

  const openCreate = () => {
    setEditingSubject(null);
    setForm(emptyForm);
    setError('');
    setShowModal(true);
  };

  const openEdit = (s: Subject) => {
    setEditingSubject(s);
    setForm({ name: s.name, code: s.code, termId: s.termId, facultyId: s.facultyId, department: s.department });
    setError('');
    setShowModal(true);
  };

  const handleSave = async () => {
    setError('');
    if (!form.name.trim()) { setError('Subject name is required.'); return; }
    if (!form.code.trim()) { setError('Subject code is required.'); return; }
    if (!form.termId) { setError('Please select a term.'); return; }
    if (!form.facultyId) { setError('Please select a faculty.'); return; }
    if (!form.department) { setError('Please select a department.'); return; }

    try {
      if (editingSubject) {
        const updated = await api.subjects.update(editingSubject.id, {
          name: form.name.trim(),
          code: form.code.trim().toUpperCase(),
          termId: form.termId,
          facultyId: form.facultyId,
          department: form.department,
        });
        setSubjects((current) => current.map((subject) => (subject.id === editingSubject.id ? updated : subject)));
      } else {
        const created = await api.subjects.create({
          name: form.name.trim(),
          code: form.code.trim().toUpperCase(),
          termId: form.termId,
          facultyId: form.facultyId,
          department: form.department,
        });
        setSubjects((current) => [created, ...current]);
      }
      setShowModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save subject.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.subjects.delete(id);
      setSubjects((current) => current.filter((subject) => subject.id !== id));
      setConfirmDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete subject.');
    }
  };

  const getTermName = (termId: string) => terms.find(t => t.id === termId)?.name || '—';
  const getFacultyName = (facultyId: string) => faculties.find(f => f.id === facultyId)?.name || '—';

  return (
    <div className="space-y-5">
      {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">{error}</div>}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Subject Management</h2>
          <p className="text-sm text-gray-500">Manage subjects, assign faculty and terms</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition font-medium text-sm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Subject
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap items-center">
          <span className="text-xs font-semibold text-gray-500">Filter by Term:</span>
          <button onClick={() => setFilterTerm('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${filterTerm === 'all' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            All ({subjects.length})
          </button>
          {terms.map(t => (
            <button key={t.id} onClick={() => setFilterTerm(t.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${filterTerm === t.id ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {t.name.split('–')[0].trim()} ({subjects.filter(s => s.termId === t.id).length})
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="Search by name or code..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full sm:w-64 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
              <tr>
                {['Subject', 'Code', 'Department', 'Term', 'Faculty', 'Created', 'Actions'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={7} className="px-5 py-8 text-center text-gray-400 text-sm">Loading subjects...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-8 text-center text-gray-400 text-sm">No subjects found</td></tr>
              ) : filtered.map(s => (
                <tr key={s.id} className="hover:bg-gray-50 transition">
                  <td className="px-5 py-3.5 font-medium text-gray-800 text-sm">{s.name}</td>
                  <td className="px-5 py-3.5"><span className="bg-indigo-100 text-indigo-700 text-xs font-mono px-2 py-0.5 rounded">{s.code}</span></td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">{s.department}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-600 max-w-[180px] truncate">{getTermName(s.termId)}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">{getFacultyName(s.facultyId)}</td>
                  <td className="px-5 py-3.5 text-xs text-gray-500">{s.createdAt}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(s)} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">Edit</button>
                      <button onClick={() => setConfirmDelete(s.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-bold text-gray-900">{editingSubject ? 'Edit Subject' : 'Add New Subject'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-2.5 rounded-lg text-sm">{error}</div>}

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject Name *</label>
                  <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="e.g. Data Structures" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject Code *</label>
                  <input type="text" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="e.g. CS201" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm">
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Term *</label>
                <select value={form.termId} onChange={e => setForm({ ...form, termId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm">
                  <option value="">Select Term</option>
                  {terms.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assign Faculty *</label>
                <select value={form.facultyId} onChange={e => setForm({ ...form, facultyId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm">
                  <option value="">Select Faculty</option>
                  {faculties.map(f => <option key={f.id} value={f.id}>{f.name} ({f.department})</option>)}
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm">Cancel</button>
              <button onClick={() => void handleSave()} className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium text-sm">
                {editingSubject ? 'Save Changes' : 'Create Subject'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="text-5xl mb-3">⚠️</div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Subject?</h3>
            <p className="text-sm text-gray-500 mb-6">This will permanently remove the subject. Existing feedback for this subject will remain.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm">Cancel</button>
              <button onClick={() => void handleDelete(confirmDelete)} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium text-sm">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
