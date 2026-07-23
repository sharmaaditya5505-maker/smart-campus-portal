import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Notices = () => {
  const { user } = useAuth();
  const [notices, setNotices] = useState([]);
  const [form, setForm] = useState({ title: '', description: '' });
  const [editId, setEditId] = useState(null);

  const fetchNotices = () => api.get('/notices').then(({ data }) => setNotices(data));

  useEffect(() => { fetchNotices(); }, []);

  const canManage = ['admin', 'faculty'].includes(user?.role);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editId) {
      await api.put(`/notices/${editId}`, form);
    } else {
      await api.post('/notices', form);
    }
    setForm({ title: '', description: '' });
    setEditId(null);
    fetchNotices();
  };

  const handleEdit = (n) => {
    setForm({ title: n.title, description: n.description });
    setEditId(n._id);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this notice?')) {
      await api.delete(`/notices/${id}`);
      fetchNotices();
    }
  };

  return (
    <Layout title="Notice Board">
      {canManage && (
        <form onSubmit={handleSubmit} className="mb-6 rounded-xl border bg-white p-6 shadow-sm">
          <input placeholder="Notice Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required
            className="mb-3 w-full rounded-lg border px-4 py-2 focus:border-indigo-500 focus:outline-none" />
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required rows={3}
            className="mb-3 w-full rounded-lg border px-4 py-2 focus:border-indigo-500 focus:outline-none" />
          <button type="submit" className="rounded-lg bg-indigo-600 px-6 py-2 text-white hover:bg-indigo-700">
            {editId ? 'Update Notice' : 'Publish Notice'}
          </button>
          {editId && (
            <button type="button" onClick={() => { setEditId(null); setForm({ title: '', description: '' }); }}
              className="ml-3 rounded-lg border px-6 py-2 hover:bg-slate-50">Cancel</button>
          )}
        </form>
      )}

      <div className="space-y-4">
        {notices.map((n) => (
          <div key={n._id} className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-indigo-900">{n.title}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {new Date(n.date).toLocaleDateString()} | By {n.createdBy?.name} ({n.createdBy?.role})
                </p>
              </div>
              {canManage && (
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(n)} className="text-indigo-600 text-sm hover:underline">Edit</button>
                  <button onClick={() => handleDelete(n._id)} className="text-red-600 text-sm hover:underline">Delete</button>
                </div>
              )}
            </div>
            <p className="mt-3 text-slate-700">{n.description}</p>
          </div>
        ))}
        {!notices.length && <p className="text-slate-500">No notices published yet.</p>}
      </div>
    </Layout>
  );
};

export default Notices;
