import { useEffect, useState } from 'react';
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [facultyData, setFacultyData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    setError('');

    if (user.role === 'student' && user.studentId) {
      api.get(`/dashboard/student/${user.studentId}`)
        .then(({ data }) => setStudentData(data))
        .catch(() => setError('Failed to load dashboard data'));
    } else if (user.role === 'admin') {
      api.get('/dashboard/stats')
        .then(({ data }) => setStats(data))
        .catch(() => setError('Failed to load dashboard data'));
    } else if (user.role === 'faculty') {
      api.get('/dashboard/faculty')
        .then(({ data }) => setFacultyData(data))
        .catch(() => setError('Failed to load dashboard data'));
    }
  }, [user]);

  if (error) {
    return (
      <Layout title="Dashboard">
        <p className="rounded-lg bg-red-50 p-4 text-red-600">{error}</p>
      </Layout>
    );
  }

  if (user?.role === 'student') {
    const attendanceChart = {
      labels: studentData?.attendanceBySubject?.map((a) => a.subject) || [],
      datasets: [{
        label: 'Attendance %',
        data: studentData?.attendanceBySubject?.map((a) => a.percentage) || [],
        backgroundColor: '#6366f1',
      }],
    };

    const marksChart = {
      labels: studentData?.marksChart?.map((m) => m.subject) || [],
      datasets: [{
        label: 'Total Marks',
        data: studentData?.marksChart?.map((m) => m.total) || [],
        backgroundColor: '#10b981',
      }],
    };

    return (
      <Layout title="Student Dashboard">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Attendance Rate" value={`${studentData?.attendanceRate || 0}%`} color="green" />
          <StatCard title="Average Score" value={studentData?.avgScore || 0} color="blue" />
          <StatCard title="Subjects" value={studentData?.marks?.length || 0} color="indigo" />
          <StatCard title="Fee Status" value={studentData?.fee?.status || 'N/A'} color="amber" />
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold">Attendance by Subject</h2>
            {studentData?.attendanceBySubject?.length ? (
              <Bar data={attendanceChart} options={{ responsive: true, plugins: { legend: { display: false } } }} />
            ) : (
              <p className="text-slate-500">No attendance data</p>
            )}
          </div>
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold">Marks Overview</h2>
            {studentData?.marksChart?.length ? (
              <Bar data={marksChart} options={{ responsive: true, plugins: { legend: { display: false } } }} />
            ) : (
              <p className="text-slate-500">No marks available</p>
            )}
          </div>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold">Recent Marks</h2>
            <div className="space-y-3">
              {studentData?.marks?.map((m) => (
                <div key={m._id} className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
                  <span>{m.subject?.name}</span>
                  <span className="font-bold text-indigo-600">{m.total} ({m.grade})</span>
                </div>
              )) || <p className="text-slate-500">No marks available</p>}
            </div>
          </div>
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold">Latest Notices</h2>
            <div className="space-y-3">
              {studentData?.notices?.map((n) => (
                <div key={n._id} className="rounded-lg bg-slate-50 p-3">
                  <p className="font-medium">{n.title}</p>
                  <p className="text-sm text-slate-500">{n.description.slice(0, 80)}...</p>
                </div>
              )) || <p className="text-slate-500">No notices</p>}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (user?.role === 'faculty') {
    return (
      <Layout title="Faculty Dashboard">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="My Subjects" value={facultyData?.subjects || 0} color="indigo" />
          <StatCard title="Attendance Marked" value={facultyData?.attendanceMarked || 0} color="blue" />
          <StatCard title="Attendance Rate" value={`${facultyData?.attendanceRate || 0}%`} color="green" />
          <StatCard title="Avg Score" value={facultyData?.avgScore || 0} color="amber" />
        </div>
        <div className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Assigned Subjects</h2>
          {facultyData?.subjectList?.length ? (
            <div className="flex flex-wrap gap-2">
              {facultyData.subjectList.map((name) => (
                <span key={name} className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-medium text-indigo-700">
                  {name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-slate-500">No subjects assigned yet</p>
          )}
        </div>
      </Layout>
    );
  }

  const feeChartData = {
    labels: ['Paid', 'Pending'],
    datasets: [{ data: [stats?.paidCount || 0, stats?.pendingCount || 0], backgroundColor: ['#10b981', '#f59e0b'] }],
  };

  const barData = {
    labels: ['Students', 'Faculty', 'Subjects', 'Notices'],
    datasets: [{
      label: 'Count',
      data: [stats?.students || 0, stats?.faculty || 0, stats?.subjects || 0, stats?.notices || 0],
      backgroundColor: '#6366f1',
    }],
  };

  return (
    <Layout title="Dashboard">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Students" value={stats?.students || 0} color="indigo" />
        <StatCard title="Faculty Members" value={stats?.faculty || 0} color="blue" />
        <StatCard title="Attendance Rate" value={`${stats?.attendanceRate || 0}%`} color="green" />
        <StatCard title="Avg Score" value={stats?.avgScore || 0} color="amber" />
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Fee Collected" value={`₹${(stats?.totalFeeCollected || 0).toLocaleString()}`} color="green" />
        <StatCard title="Pending Fees" value={`₹${(stats?.totalPending || 0).toLocaleString()}`} color="rose" />
        <StatCard title="Subjects" value={stats?.subjects || 0} color="indigo" />
        <StatCard title="Notices" value={stats?.notices || 0} color="blue" />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Campus Overview</h2>
          <Bar data={barData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
        </div>
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Fee Status</h2>
          <div className="mx-auto max-w-xs">
            <Doughnut data={feeChartData} />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
