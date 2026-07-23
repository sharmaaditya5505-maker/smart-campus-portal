import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';

const toDateInputValue = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatRecordDate = (date) =>
  new Date(date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

const Attendance = () => {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ subject: '', date: toDateInputValue(), records: [] });

  useEffect(() => {
    api.get('/students').then(({ data }) => setStudents(data));
    api.get('/academic/subjects').then(({ data }) => setSubjects(data));
  }, []);

  useEffect(() => {
    if (!form.subject || !students.length) return;

    setLoading(true);
    api
      .get('/attendance', { params: { subjectId: form.subject, date: form.date } })
      .then(({ data }) => {
        setRecords(data);
        setForm((f) => ({
          ...f,
          records: students.map((s) => {
            const existing = data.find(
              (r) => (r.student?._id || r.student)?.toString() === s._id.toString()
            );
            return { student: s._id, status: existing?.status || 'present' };
          }),
        }));
      })
      .catch(() => alert('Failed to load attendance records'))
      .finally(() => setLoading(false));
  }, [form.subject, form.date, students]);

  const refreshRecords = () =>
    api
      .get('/attendance', { params: { subjectId: form.subject, date: form.date } })
      .then(({ data }) => setRecords(data));

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/attendance/bulk', {
        subject: form.subject,
        date: form.date,
        records: form.records,
      });
      await refreshRecords();
      alert('Attendance marked successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to mark attendance');
    }
  };

  const toggleStatus = (studentId) => {
    setForm((f) => ({
      ...f,
      records: f.records.map((r) =>
        r.student === studentId ? { ...r, status: r.status === 'present' ? 'absent' : 'present' } : r
      ),
    }));
  };

  return (
    <Layout title="Attendance Management">
      <form onSubmit={handleBulkSubmit} className="mb-6 rounded-xl border bg-white p-6 shadow-sm">
        <div className="mb-4 grid gap-4 md:grid-cols-2">
          <select
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            required
            className="rounded-lg border px-4 py-2 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Select Subject</option>
            {subjects.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.code})
              </option>
            ))}
          </select>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
            className="rounded-lg border px-4 py-2 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        {form.subject && (
          <>
            {loading ? (
              <p className="mb-4 text-slate-500">Loading attendance...</p>
            ) : (
              <div className="mb-4 max-h-64 space-y-2 overflow-y-auto">
                {students.map((s) => {
                  const rec = form.records.find((r) => r.student === s._id);
                  return (
                    <div key={s._id} className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
                      <span>
                        {s.rollNumber} - {s.user?.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleStatus(s._id)}
                        className={`rounded-full px-4 py-1 text-sm font-medium ${
                          rec?.status === 'present'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {rec?.status || 'present'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-indigo-600 px-6 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              Mark Attendance
            </button>
          </>
        )}
      </form>

      <div className="rounded-xl border bg-white shadow-sm">
        <h2 className="border-b px-6 py-4 font-semibold">Records for {formatRecordDate(form.date)}</h2>
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Student</th>
              <th className="px-4 py-3 text-left">Subject</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {records.length ? (
              records.map((r) => (
                <tr key={r._id} className="border-t">
                  <td className="px-4 py-3">{formatRecordDate(r.date)}</td>
                  <td className="px-4 py-3">{r.student?.user?.name || r.student?.rollNumber}</td>
                  <td className="px-4 py-3">{r.subject?.name}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        r.status === 'present'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                  No attendance records for this date.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Layout>
  );
};

export default Attendance;
