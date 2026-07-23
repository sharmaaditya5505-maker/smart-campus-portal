import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const MyTimetable = () => {
  const { user } = useAuth();
  const [timetable, setTimetable] = useState([]);
  const [student, setStudent] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.studentId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    api.get(`/students/${user.studentId}`)
      .then(({ data }) => {
        setStudent(data);
        return api.get('/academic/timetable', {
          params: { branch: data.branch, semester: data.semester, section: data.section },
        });
      })
      .then((res) => setTimetable(res.data))
      .catch(() => setError('Failed to load timetable'))
      .finally(() => setLoading(false));
  }, [user]);

  const grouped = days.map((day) => ({
    day,
    entries: timetable.filter((t) => t.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime)),
  }));

  return (
    <Layout title="My Timetable">
      {student && (
        <p className="mb-6 text-slate-600">
          {student.branch} · Semester {student.semester} · Section {student.section}
        </p>
      )}
      {loading && <p className="text-slate-500">Loading timetable...</p>}
      {error && <p className="rounded-lg bg-red-50 p-4 text-red-600">{error}</p>}
      {!loading && !error && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {grouped.map(({ day, entries }) => (
            <div key={day} className="rounded-xl border bg-white p-4 shadow-sm">
              <h3 className="mb-3 font-semibold text-indigo-700">{day}</h3>
              {entries.length === 0 ? (
                <p className="text-sm text-slate-400">No classes</p>
              ) : (
                <div className="space-y-3">
                  {entries.map((t) => (
                    <div key={t._id} className="rounded-lg bg-slate-50 p-3">
                      <p className="font-medium">{t.subject?.name}</p>
                      <p className="text-sm text-slate-500">{t.startTime} - {t.endTime}</p>
                      <p className="text-sm text-slate-500">Room {t.room} · {t.faculty?.name}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
};

export default MyTimetable;
