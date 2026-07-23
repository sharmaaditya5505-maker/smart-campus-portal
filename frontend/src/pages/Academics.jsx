import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';

const emptySubject = { name: '', code: '', branch: 'Computer Science', semester: 4, credits: 4, faculty: '' };
const emptyTt = { branch: 'Computer Science', semester: 4, section: 'A', day: 'Monday', startTime: '09:00', endTime: '10:00', subject: '', faculty: '', room: '' };

const Academics = () => {
  const [subjects, setSubjects] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [subjectForm, setSubjectForm] = useState(emptySubject);
  const [ttForm, setTtForm] = useState(emptyTt);
  const [editingSubject, setEditingSubject] = useState(null);
  const [editingTt, setEditingTt] = useState(null);

  const fetchData = () => {
    api.get('/academic/subjects').then(({ data }) => setSubjects(data));
    api.get('/academic/timetable').then(({ data }) => setTimetable(data));
    api.get('/academic/faculty').then(({ data }) => setFacultyList(data));
  };

  useEffect(() => { fetchData(); }, []);

  const saveSubject = async (e) => {
    e.preventDefault();
    const payload = { ...subjectForm, faculty: subjectForm.faculty || undefined };
    if (editingSubject) {
      await api.put(`/academic/subjects/${editingSubject}`, payload);
      setEditingSubject(null);
    } else {
      await api.post('/academic/subjects', payload);
    }
    setSubjectForm(emptySubject);
    fetchData();
  };

  const editSubject = (s) => {
    setEditingSubject(s._id);
    setSubjectForm({
      name: s.name,
      code: s.code,
      branch: s.branch,
      semester: s.semester,
      credits: s.credits,
      faculty: s.faculty?._id || '',
    });
  };

  const cancelSubjectEdit = () => {
    setEditingSubject(null);
    setSubjectForm(emptySubject);
  };

  const deleteSubject = async (id) => {
    if (confirm('Delete subject?')) { await api.delete(`/academic/subjects/${id}`); fetchData(); }
  };

  const saveTimetable = async (e) => {
    e.preventDefault();
    const payload = { ...ttForm, faculty: ttForm.faculty || undefined };
    if (editingTt) {
      await api.put(`/academic/timetable/${editingTt}`, payload);
      setEditingTt(null);
    } else {
      await api.post('/academic/timetable', payload);
    }
    setTtForm(emptyTt);
    fetchData();
  };

  const editTt = (t) => {
    setEditingTt(t._id);
    setTtForm({
      branch: t.branch,
      semester: t.semester,
      section: t.section,
      day: t.day,
      startTime: t.startTime,
      endTime: t.endTime,
      subject: t.subject?._id || '',
      faculty: t.faculty?._id || '',
      room: t.room,
    });
  };

  const cancelTtEdit = () => {
    setEditingTt(null);
    setTtForm(emptyTt);
  };

  const deleteTt = async (id) => {
    if (confirm('Delete entry?')) { await api.delete(`/academic/timetable/${id}`); fetchData(); }
  };

  return (
    <Layout title="Academic Module">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 text-lg font-semibold">{editingSubject ? 'Edit Subject' : 'Subjects'}</h2>
          <form onSubmit={saveSubject} className="mb-4 grid gap-2 rounded-xl border bg-white p-4 shadow-sm">
            <input placeholder="Subject Name" value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} required className="rounded border px-3 py-2" />
            <input placeholder="Subject Code" value={subjectForm.code} onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })} required className="rounded border px-3 py-2" />
            <input placeholder="Branch" value={subjectForm.branch} onChange={(e) => setSubjectForm({ ...subjectForm, branch: e.target.value })} className="rounded border px-3 py-2" />
            <input type="number" placeholder="Semester" value={subjectForm.semester} onChange={(e) => setSubjectForm({ ...subjectForm, semester: Number(e.target.value) })} className="rounded border px-3 py-2" />
            <select value={subjectForm.faculty} onChange={(e) => setSubjectForm({ ...subjectForm, faculty: e.target.value })} className="rounded border px-3 py-2">
              <option value="">Assign Faculty (optional)</option>
              {facultyList.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
            </select>
            <div className="flex gap-2">
              <button type="submit" className="flex-1 rounded bg-indigo-600 py-2 text-white hover:bg-indigo-700">
                {editingSubject ? 'Update Subject' : 'Add Subject'}
              </button>
              {editingSubject && (
                <button type="button" onClick={cancelSubjectEdit} className="rounded border px-4 py-2 text-slate-600 hover:bg-slate-50">Cancel</button>
              )}
            </div>
          </form>
          <div className="space-y-2">
            {subjects.map((s) => (
              <div key={s._id} className="flex items-center justify-between rounded-lg border bg-white p-3 shadow-sm">
                <div>
                  <p className="font-medium">{s.name} ({s.code})</p>
                  <p className="text-sm text-slate-500">{s.branch} - Sem {s.semester} | {s.faculty?.name || 'No faculty'}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => editSubject(s)} className="text-indigo-600 text-sm hover:underline">Edit</button>
                  <button onClick={() => deleteSubject(s._id)} className="text-red-600 text-sm hover:underline">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-4 text-lg font-semibold">{editingTt ? 'Edit Timetable' : 'Timetable'}</h2>
          <form onSubmit={saveTimetable} className="mb-4 grid gap-2 rounded-xl border bg-white p-4 shadow-sm">
            <input placeholder="Branch" value={ttForm.branch} onChange={(e) => setTtForm({ ...ttForm, branch: e.target.value })} required className="rounded border px-3 py-2" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="Semester" value={ttForm.semester} onChange={(e) => setTtForm({ ...ttForm, semester: Number(e.target.value) })} required className="rounded border px-3 py-2" />
              <input placeholder="Section" value={ttForm.section} onChange={(e) => setTtForm({ ...ttForm, section: e.target.value })} required className="rounded border px-3 py-2" />
            </div>
            <select value={ttForm.day} onChange={(e) => setTtForm({ ...ttForm, day: e.target.value })} className="rounded border px-3 py-2">
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => <option key={d}>{d}</option>)}
            </select>
            <select value={ttForm.subject} onChange={(e) => setTtForm({ ...ttForm, subject: e.target.value })} required className="rounded border px-3 py-2">
              <option value="">Select Subject</option>
              {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
            <select value={ttForm.faculty} onChange={(e) => setTtForm({ ...ttForm, faculty: e.target.value })} className="rounded border px-3 py-2">
              <option value="">Select Faculty (optional)</option>
              {facultyList.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="time" value={ttForm.startTime} onChange={(e) => setTtForm({ ...ttForm, startTime: e.target.value })} className="rounded border px-3 py-2" />
              <input type="time" value={ttForm.endTime} onChange={(e) => setTtForm({ ...ttForm, endTime: e.target.value })} className="rounded border px-3 py-2" />
            </div>
            <input placeholder="Room" value={ttForm.room} onChange={(e) => setTtForm({ ...ttForm, room: e.target.value })} className="rounded border px-3 py-2" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 rounded bg-indigo-600 py-2 text-white hover:bg-indigo-700">
                {editingTt ? 'Update Entry' : 'Add Timetable Entry'}
              </button>
              {editingTt && (
                <button type="button" onClick={cancelTtEdit} className="rounded border px-4 py-2 text-slate-600 hover:bg-slate-50">Cancel</button>
              )}
            </div>
          </form>
          <div className="space-y-2">
            {timetable.map((t) => (
              <div key={t._id} className="flex items-center justify-between rounded-lg border bg-white p-3 shadow-sm">
                <div>
                  <p className="font-medium">{t.day} | {t.startTime} - {t.endTime}</p>
                  <p className="text-sm text-slate-500">{t.subject?.name} | Room: {t.room} | {t.faculty?.name}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => editTt(t)} className="text-indigo-600 text-sm hover:underline">Edit</button>
                  <button onClick={() => deleteTt(t._id)} className="text-red-600 text-sm hover:underline">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Academics;
