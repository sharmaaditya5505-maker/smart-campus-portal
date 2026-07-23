import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const MyAttendance = () => {
  const { user } = useAuth();
  const [report, setReport] = useState([]);

  useEffect(() => {
    if (user?.studentId) {
      api.get(`/attendance/report/${user.studentId}`).then(({ data }) => setReport(data));
    }
  }, [user]);

  return (
    <Layout title="My Attendance">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {report.map((item) => (
          <div key={item.subject._id} className="rounded-xl border bg-white p-6 shadow-sm">
            <h3 className="font-semibold text-indigo-900">{item.subject.name}</h3>
            <p className="text-sm text-slate-500">{item.subject.code}</p>
            <div className="mt-4">
              <div className="mb-2 flex justify-between text-sm">
                <span>Present: {item.present}</span>
                <span>Absent: {item.absent}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${item.percentage}%` }} />
              </div>
              <p className="mt-2 text-2xl font-bold text-emerald-600">{item.percentage}%</p>
            </div>
          </div>
        ))}
        {!report.length && <p className="text-slate-500">No attendance records found.</p>}
      </div>
    </Layout>
  );
};

export default MyAttendance;
