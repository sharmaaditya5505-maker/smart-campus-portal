import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';

const emptyForm = {
  name: '', email: '', password: '', rollNumber: '', branch: 'Computer Science',
  semester: 4, section: 'A', phone: '', address: '', parentName: '', parentPhone: '',
};

const Students = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  const fetchStudents = () => {
    api.get('/students', { params: { search } }).then(({ data }) => setStudents(data));
  };

  useEffect(() => { fetchStudents(); }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editId) {
      const { name, email, ...rest } = form;
      await api.put(`/students/${editId}`, { name, email, ...rest });
    } else {
      await api.post('/students', form);
    }
    setShowForm(false);
    setForm(emptyForm);
    setEditId(null);
    fetchStudents();
  };

  const handleEdit = (s) => {
    setForm({
      name: s.user?.name || '', email: s.user?.email || '', password: '',
      rollNumber: s.rollNumber, branch: s.branch, semester: s.semester, section: s.section,
      phone: s.phone || '', address: s.address || '', parentName: s.parentName || '', parentPhone: s.parentPhone || '',
    });
    setEditId(s._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this student?')) {
      await api.delete(`/students/${id}`);
      fetchStudents();
    }
  };

  return (
    <Layout title="Student Management">
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <input
          placeholder="Search by name, roll no, branch..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-lg border border-slate-300 px-4 py-2 focus:border-indigo-500 focus:outline-none"
        />
        <button onClick={() => { setShowForm(!showForm); setEditId(null); setForm(emptyForm); }}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700">
          {showForm ? 'Cancel' : '+ Add Student'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 grid gap-4 rounded-xl border bg-white p-6 shadow-sm md:grid-cols-2 lg:grid-cols-3">
          {['name', 'email', 'rollNumber', 'branch', 'section', 'phone', 'address', 'parentName', 'parentPhone'].map((f) => (
            <input key={f} name={f} placeholder={f.replace(/([A-Z])/g, ' $1')} value={form[f]} required={['name','email','rollNumber','branch','section'].includes(f)}
              onChange={(e) => setForm({ ...form, [f]: e.target.value })}
              className="rounded-lg border px-3 py-2 focus:border-indigo-500 focus:outline-none" />
          ))}
          {!editId && <input type="password" placeholder="Password" value={form.password} required
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="rounded-lg border px-3 py-2 focus:border-indigo-500 focus:outline-none" />}
          <input type="number" placeholder="Semester" value={form.semester} min={1} max={8}
            onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}
            className="rounded-lg border px-3 py-2 focus:border-indigo-500 focus:outline-none" />
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 md:col-span-2 lg:col-span-3">
            {editId ? 'Update Student' : 'Create Student'}
          </button>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Roll No</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">Sem</th>
              <th className="px-4 py-3">Section</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s._id} className="border-t hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">{s.rollNumber}</td>
                <td className="px-4 py-3">{s.user?.name}</td>
                <td className="px-4 py-3">{s.branch}</td>
                <td className="px-4 py-3">{s.semester}</td>
                <td className="px-4 py-3">{s.section}</td>
                <td className="px-4 py-3">{s.phone}</td>
                <td className="px-4 py-3">
                  <button onClick={() => handleEdit(s)} className="mr-2 text-indigo-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(s._id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
};

export default Students;
