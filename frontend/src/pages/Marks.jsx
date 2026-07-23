import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Marks = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [marks, setMarks] = useState([]);
  const [form, setForm] = useState({ student: '', subject: '', internalMarks: 0, externalMarks: 0, practicalMarks: 0 });
  const [editingId, setEditingId] = useState(null);

  const fetchMarks = () => api.get('/marks').then(({ data }) => setMarks(data));

  useEffect(() => {
    if (user?.role !== 'student') {
      api.get('/students').then(({ data }) => setStudents(data));
      api.get('/academic/subjects').then(({ data }) => setSubjects(data));
      fetchMarks();
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      internalMarks: Number(form.internalMarks),
      externalMarks: Number(form.externalMarks),
      practicalMarks: Number(form.practicalMarks),
    };
    if (editingId) {
      await api.put(`/marks/${editingId}`, payload);
      setEditingId(null);
    } else {
      await api.post('/marks', payload);
    }
    setForm({ student: '', subject: '', internalMarks: 0, externalMarks: 0, practicalMarks: 0 });
    fetchMarks();
  };

  const handleEdit = (m) => {
    setEditingId(m._id);
    setForm({
      student: m.student?._id || m.student,
      subject: m.subject?._id || m.subject,
      internalMarks: m.internalMarks,
      externalMarks: m.externalMarks,
      practicalMarks: m.practicalMarks,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ student: '', subject: '', internalMarks: 0, externalMarks: 0, practicalMarks: 0 });
  };

  const handleDelete = async (id) => {
    if (confirm('Delete marks record?')) { await api.delete(`/marks/${id}`); fetchMarks(); }
  };

  return (
    <Layout title="Marks Management">
      <form onSubmit={handleSubmit} className="mb-6 grid gap-4 rounded-xl border bg-white p-6 shadow-sm md:grid-cols-3 lg:grid-cols-6">
        <select value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })} required className="rounded border px-3 py-2">
          <option value="">Select Student</option>
          {students.map((s) => <option key={s._id} value={s._id}>{s.rollNumber} - {s.user?.name}</option>)}
        </select>
        <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required className="rounded border px-3 py-2">
          <option value="">Select Subject</option>
          {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>
        <input type="number" placeholder="Internal (30)" max={30} value={form.internalMarks} onChange={(e) => setForm({ ...form, internalMarks: e.target.value })} className="rounded border px-3 py-2" />
        <input type="number" placeholder="External (50)" max={50} value={form.externalMarks} onChange={(e) => setForm({ ...form, externalMarks: e.target.value })} className="rounded border px-3 py-2" />
        <input type="number" placeholder="Practical (20)" max={20} value={form.practicalMarks} onChange={(e) => setForm({ ...form, practicalMarks: e.target.value })} className="rounded border px-3 py-2" />
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded bg-indigo-600 py-2 text-white hover:bg-indigo-700">
            {editingId ? 'Update' : 'Save Marks'}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="rounded border px-3 py-2 text-slate-600">Cancel</button>
          )}
        </div>
      </form>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr>
            <th className="px-4 py-3 text-left">Student</th>
            <th className="px-4 py-3 text-left">Subject</th>
            <th className="px-4 py-3 text-left">Internal</th>
            <th className="px-4 py-3 text-left">External</th>
            <th className="px-4 py-3 text-left">Practical</th>
            <th className="px-4 py-3 text-left">Total</th>
            <th className="px-4 py-3 text-left">Grade</th>
            <th className="px-4 py-3 text-left">Actions</th>
          </tr></thead>
          <tbody>
            {marks.map((m) => (
              <tr key={m._id} className="border-t">
                <td className="px-4 py-3">{m.student?.user?.name || m.student?.rollNumber}</td>
                <td className="px-4 py-3">{m.subject?.name}</td>
                <td className="px-4 py-3">{m.internalMarks}</td>
                <td className="px-4 py-3">{m.externalMarks}</td>
                <td className="px-4 py-3">{m.practicalMarks}</td>
                <td className="px-4 py-3 font-bold">{m.total}</td>
                <td className="px-4 py-3"><span className="rounded bg-indigo-100 px-2 py-0.5 font-medium text-indigo-700">{m.grade}</span></td>
                <td className="px-4 py-3 space-x-2">
                  <button onClick={() => handleEdit(m)} className="text-indigo-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(m._id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
};

export default Marks;
