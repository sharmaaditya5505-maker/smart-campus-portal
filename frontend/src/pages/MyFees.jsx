import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const MyFees = () => {
  const { user } = useAuth();
  const [fee, setFee] = useState(null);

  useEffect(() => {
    if (user?.studentId) {
      api.get(`/fees/student/${user.studentId}`).then(({ data }) => setFee(data)).catch(() => setFee(null));
    }
  }, [user]);

  if (!fee) {
    return (
      <Layout title="My Fees">
        <p className="text-slate-500">No fee record found for your account.</p>
      </Layout>
    );
  }

  const statusColor = { paid: 'bg-emerald-100 text-emerald-700', partial: 'bg-amber-100 text-amber-700', pending: 'bg-red-100 text-red-700' };

  return (
    <Layout title="My Fees">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Tuition Fee</p>
          <p className="text-2xl font-bold">₹{fee.tuitionFee?.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Hostel Fee</p>
          <p className="text-2xl font-bold">₹{fee.hostelFee?.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Transport Fee</p>
          <p className="text-2xl font-bold">₹{fee.transportFee?.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border bg-indigo-50 p-6 shadow-sm">
          <p className="text-sm text-indigo-600">Total Fee</p>
          <p className="text-2xl font-bold text-indigo-900">₹{fee.totalFee?.toLocaleString()}</p>
        </div>
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border bg-emerald-50 p-6">
          <p className="text-sm text-emerald-600">Paid Amount</p>
          <p className="text-3xl font-bold text-emerald-900">₹{fee.paidAmount?.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border bg-rose-50 p-6">
          <p className="text-sm text-rose-600">Pending Amount</p>
          <p className="text-3xl font-bold text-rose-900">₹{fee.pendingAmount?.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border bg-white p-6">
          <p className="text-sm text-slate-500">Payment Status</p>
          <p className={`mt-2 inline-block rounded-full px-4 py-1 text-lg font-bold capitalize ${statusColor[fee.status]}`}>{fee.status}</p>
        </div>
      </div>
    </Layout>
  );
};

export default MyFees;
