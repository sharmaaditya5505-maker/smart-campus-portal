import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';

const Fees = () => {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ student: '', tuitionFee: 50000, hostelFee: 20000, transportFee: 5000, paidAmount: 0 });
  const [payAmount, setPayAmount] = useState({});

  const fetchFees = () => api.get('/fees').then(({ data }) => setFees(data));

  useEffect(() => {
    api.get('/students').then(({ data }) => setStudents(data));
    fetchFees();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/fees', { ...form, tuitionFee: Number(form.tuitionFee), hostelFee: Number(form.hostelFee), transportFee: Number(form.transportFee), paidAmount: Number(form.paidAmount) });
    setForm({ student: '', tuitionFee: 50000, hostelFee: 20000, transportFee: 5000, paidAmount: 0 });
    fetchFees();
  };

  const handlePayment = async (id) => {
    const amount = Number(payAmount[id]);
    if (!amount) return;
    await api.post(`/fees/${id}/pay`, { amount });
    setPayAmount({ ...payAmount, [id]: '' });
    fetchFees();
  };

  const statusColor = { paid: 'bg-emerald-100 text-emerald-700', partial: 'bg-amber-100 text-amber-700', pending: 'bg-red-100 text-red-700' };

  return (
    <Layout title="Fee Management">
      <form onSubmit={handleCreate} className="mb-6 grid gap-4 rounded-xl border bg-white p-6 shadow-sm md:grid-cols-3 lg:grid-cols-6">
        <select value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })} required className="rounded border px-3 py-2">
          <option value="">Select Student</option>
          {students.map((s) => <option key={s._id} value={s._id}>{s.rollNumber} - {s.user?.name}</option>)}
        </select>
        <input type="number" placeholder="Tuition Fee" value={form.tuitionFee} onChange={(e) => setForm({ ...form, tuitionFee: e.target.value })} className="rounded border px-3 py-2" />
        <input type="number" placeholder="Hostel Fee" value={form.hostelFee} onChange={(e) => setForm({ ...form, hostelFee: e.target.value })} className="rounded border px-3 py-2" />
        <input type="number" placeholder="Transport Fee" value={form.transportFee} onChange={(e) => setForm({ ...form, transportFee: e.target.value })} className="rounded border px-3 py-2" />
        <input type="number" placeholder="Paid Amount" value={form.paidAmount} onChange={(e) => setForm({ ...form, paidAmount: e.target.value })} className="rounded border px-3 py-2" />
        <button type="submit" className="rounded bg-indigo-600 py-2 text-white hover:bg-indigo-700">Create Fee Record</button>
      </form>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr>
            <th className="px-4 py-3 text-left">Student</th>
            <th className="px-4 py-3 text-left">Total Fee</th>
            <th className="px-4 py-3 text-left">Paid</th>
            <th className="px-4 py-3 text-left">Pending</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-left">Record Payment</th>
          </tr></thead>
          <tbody>
            {fees.map((f) => (
              <tr key={f._id} className="border-t">
                <td className="px-4 py-3">{f.student?.user?.name} ({f.student?.rollNumber})</td>
                <td className="px-4 py-3">₹{f.totalFee?.toLocaleString()}</td>
                <td className="px-4 py-3">₹{f.paidAmount?.toLocaleString()}</td>
                <td className="px-4 py-3">₹{f.pendingAmount?.toLocaleString()}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColor[f.status]}`}>{f.status}</span></td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <input type="number" placeholder="Amount" value={payAmount[f._id] || ''} onChange={(e) => setPayAmount({ ...payAmount, [f._id]: e.target.value })}
                      className="w-24 rounded border px-2 py-1" />
                    <button onClick={() => handlePayment(f._id)} className="rounded bg-emerald-600 px-3 py-1 text-white text-xs hover:bg-emerald-700">Pay</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
};

export default Fees;
