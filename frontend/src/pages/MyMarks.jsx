import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const MyMarks = () => {
  const { user } = useAuth();
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (user?.studentId) {
      api.get(`/marks/result/${user.studentId}`).then(({ data }) => setResult(data));
    }
  }, [user]);

  return (
    <Layout title="My Marks & Results">
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-indigo-50 p-6">
          <p className="text-sm text-indigo-600">Average Score</p>
          <p className="text-3xl font-bold text-indigo-900">{result?.averageScore || 0}</p>
        </div>
        <div className="rounded-xl border bg-emerald-50 p-6">
          <p className="text-sm text-emerald-600">Total Subjects</p>
          <p className="text-3xl font-bold text-emerald-900">{result?.marks?.length || 0}</p>
        </div>
        <div className="rounded-xl border bg-amber-50 p-6">
          <p className="text-sm text-amber-600">Total Credits</p>
          <p className="text-3xl font-bold text-amber-900">{result?.totalCredits || 0}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr>
            <th className="px-4 py-3 text-left">Subject</th>
            <th className="px-4 py-3 text-left">Internal</th>
            <th className="px-4 py-3 text-left">External</th>
            <th className="px-4 py-3 text-left">Practical</th>
            <th className="px-4 py-3 text-left">Total</th>
            <th className="px-4 py-3 text-left">Grade</th>
          </tr></thead>
          <tbody>
            {result?.marks?.map((m) => (
              <tr key={m._id} className="border-t">
                <td className="px-4 py-3 font-medium">{m.subject?.name} ({m.subject?.code})</td>
                <td className="px-4 py-3">{m.internalMarks}</td>
                <td className="px-4 py-3">{m.externalMarks}</td>
                <td className="px-4 py-3">{m.practicalMarks}</td>
                <td className="px-4 py-3 font-bold">{m.total}</td>
                <td className="px-4 py-3"><span className="rounded bg-indigo-100 px-2 py-0.5 font-medium text-indigo-700">{m.grade}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
};

export default MyMarks;
