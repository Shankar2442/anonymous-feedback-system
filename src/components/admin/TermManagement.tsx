import { useEffect, useState } from 'react';
import { Term } from '../../types';
import { api } from '../../lib/api';

const emptyForm = { name: '', startDate: '', endDate: '', isActive: false };

export const TermManagement = () => {
  const [terms, setTerms] = useState<Term[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTerm, setEditingTerm] = useState<Term | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => {
    const loadTerms = async () => {
      try {
        setTerms(await api.terms.list());
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load terms.');
      } finally {
        setLoading(false);
      }
    };

    void loadTerms();
  }, []);

  const openCreate = () => {
    setEditingTerm(null);
    setForm(emptyForm);
    setError('');
    setShowModal(true);
  };

  const openEdit = (t: Term) => {
    setEditingTerm(t);
    setForm({ name: t.name, startDate: t.startDate, endDate: t.endDate, isActive: t.isActive });
    setError('');
    setShowModal(true);
  };

  const handleSave = async () => {
    setError('');
    if (!form.name.trim()) { setError('Term name is required.'); return; }
    if (!form.startDate) { setError('Start date is required.'); return; }
    if (!form.endDate) { setError('End date is required.'); return; }
    if (form.startDate >= form.endDate) { setError('End date must be after start date.'); return; }

    try {
      if (editingTerm) {
        const updated = await api.terms.update(editingTerm.id, {
          name: form.name.trim(),
          startDate: form.startDate,
          endDate: form.endDate,
          isActive: form.isActive,
        });
        setTerms((current) => current.map((term) => (term.id === editingTerm.id ? updated : term)));
      } else {
        const created = await api.terms.create({
          name: form.name.trim(),
          startDate: form.startDate,
          endDate: form.endDate,
          isActive: form.isActive,
        });
        setTerms((current) => [created, ...current]);
      }
      setShowModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save term.');
    }
  };

  const handleToggleActive = async (term: Term) => {
    try {
      const updated = await api.terms.update(term.id, {
        name: term.name,
        startDate: term.startDate,
        endDate: term.endDate,
        isActive: !term.isActive,
      });
      setTerms((current) => current.map((item) => (item.id === term.id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update term.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.terms.delete(id);
      setTerms((current) => current.filter((term) => term.id !== id));
      setConfirmDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete term.');
    }
  };

  return (
    <div className="space-y-5">
      {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">{error}</div>}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Term Management</h2>
          <p className="text-sm text-gray-500">Create and manage academic terms</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition font-medium text-sm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Term
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Terms', value: terms.length, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Active Terms', value: terms.filter(t => t.isActive).length, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Inactive Terms', value: terms.filter(t => !t.isActive).length, color: 'text-gray-600', bg: 'bg-gray-50' },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-xl p-4 text-center`}>
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-gray-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
              <tr>
                {['Term Name', 'Start Date', 'End Date', 'Status', 'Created', 'Actions'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400 text-sm">Loading terms...</td></tr>
              ) : terms.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400 text-sm">No terms created yet</td></tr>
              ) : terms.map(t => (
                <tr key={t.id} className="hover:bg-gray-50 transition">
                  <td className="px-5 py-3.5 font-medium text-gray-800 text-sm">{t.name}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">{t.startDate}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">{t.endDate}</td>
                  <td className="px-5 py-3.5">
                    <button onClick={() => void handleToggleActive(t)}
                      className={`text-xs px-2.5 py-1 rounded-full font-semibold transition ${t.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                      {t.isActive ? '● Active' : '○ Inactive'}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-gray-500">{t.createdAt}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(t)} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">Edit</button>
                      <button onClick={() => setConfirmDelete(t.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Delete</button>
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
              <h3 className="text-lg font-bold text-gray-900">{editingTerm ? 'Edit Term' : 'Add New Term'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-2.5 rounded-lg text-sm">{error}</div>}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Term Name *</label>
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                  placeholder="e.g. Term 1 – Jan to Mar 2025" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                  <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
                  <input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="termActive" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })}
                  className="h-4 w-4 text-indigo-600 rounded" />
                <label htmlFor="termActive" className="text-sm text-gray-700">Mark as Active Term</label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm">Cancel</button>
              <button onClick={() => void handleSave()} className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium text-sm">
                {editingTerm ? 'Save Changes' : 'Create Term'}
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
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Term?</h3>
            <p className="text-sm text-gray-500 mb-6">This will remove the term. Subjects linked to this term will be unaffected but may lose context.</p>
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
