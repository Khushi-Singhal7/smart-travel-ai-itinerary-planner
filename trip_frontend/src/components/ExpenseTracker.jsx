import React, { useEffect, useState } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, Legend, ResponsiveContainer } from 'recharts';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const API_BASE = "http://localhost:8080";
const CATEGORY_COLORS = {
  TRANSPORT: '#8884d8',
  FOOD: '#82ca9d',
  ACCOMMODATION: '#ffc658',
  ATTRACTION: '#d0ed57',
  SHOPPING: '#a4de6c',
  OTHER: '#8dd1e1',
  UNSPECIFIED: '#d3d3d3'
};

export default function ExpenseTracker({ token }) {
  const authHeaders = { Authorization: `Bearer ${token || localStorage.getItem("token")}` };
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  // Form state
  const [form, setForm] = useState({ category: 'OTHER', type: 'ACTUAL', amount: '', description: '', expenseDate: '' });

  // Fetch user trips
  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const savedUser = JSON.parse(localStorage.getItem("user"));
        if (!savedUser) return;
        const res = await axios.get(`${API_BASE}/trips/user/${savedUser.id}`, { headers: authHeaders });
        setTrips(res.data || []);
      } catch (err) {
        console.error(err);
        toast.error("Failed to fetch trips");
      }
    };
    fetchTrips();
  }, []);

  // Fetch expenses when trip changes
  useEffect(() => {
    if (!selectedTripId) return;
    fetchExpenses(selectedTripId);
  }, [selectedTripId]);

  const fetchExpenses = async (tripId) => {
    setLoading(true);
    try {
      const [expRes, sumRes] = await Promise.all([
        axios.get(`${API_BASE}/expenses/trip/${tripId}`, { headers: authHeaders }),
        axios.get(`${API_BASE}/expenses/trip/${tripId}/summary`, { headers: authHeaders })
      ]);
      setExpenses(expRes.data || []);
      setSummary(sumRes.data || null);
      if (sumRes.data?.budgetExceeded) toast.warn('⚠️ Budget exceeded for this trip!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  };

  const handleTripSelect = (e) => {
    const tripId = Number(e.target.value);
    setSelectedTripId(tripId);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!selectedTripId) return toast.error("Select a trip first!");
    if (!form.amount || isNaN(Number(form.amount))) return toast.error('Enter valid amount');

    try {
      const payload = {
        amount: Number(form.amount),
        category: form.category,
        type: form.type,
        description: form.description,
        expenseDate: form.expenseDate || null
      };
      await axios.post(`${API_BASE}/expenses/trip/${selectedTripId}`, payload, { headers: authHeaders });
      toast.success('Expense added');
      setForm({ category: 'OTHER', type: 'ACTUAL', amount: '', description: '', expenseDate: '' });
      fetchExpenses(selectedTripId);
    } catch (err) {
      console.error(err);
      toast.error('Failed to add expense');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await axios.delete(`${API_BASE}/expenses/${id}`, { headers: authHeaders });
      toast.success('Expense deleted');
      fetchExpenses(selectedTripId);
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete expense');
    }
  };

  const pieData = summary?.byCategoryActual
    ? Object.keys(summary.byCategoryActual).map(k => ({ name: k, value: summary.byCategoryActual[k] }))
    : [];

  const progressPercent = summary?.tripBudget ? Math.min(100, Math.round((summary.actualTotal / summary.tripBudget) * 100)) : 0;

  return (
    <div className="p-6 bg-green-50 rounded-lg shadow-lg mt-30">
      <ToastContainer position="top-right" />

      <h3 className="text-xl font-bold text-green-800 mb-4">Select Trip to View Expenses</h3>
      <div className="max-w-md mx-auto mb-6 relative">
  <select
    onChange={handleTripSelect}
    value={selectedTripId || ""}
    className="appearance-none w-full p-4 pr-10 text-green-800 font-medium bg-white border border-green-300 rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-green-400 transition"
  >
    <option value="" disabled>Select a Trip</option>
    {trips.map(trip => (
      <option key={trip.id} value={trip.id}>
        {trip.title} ({trip.destination})
      </option>
    ))}
  </select>
  {/* Custom arrow */}
  <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center">
    <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  </div>
</div>


      {selectedTripId && (
        <>
          {/* Budget Progress */}
          {summary?.tripBudget && (
            <div className="mb-6">
              <h4 className="text-green-800 font-semibold">Budget Used: ₹{summary.actualTotal} / ₹{summary.tripBudget}</h4>
              <div className="w-full bg-green-200 rounded-full h-4 mt-1">
                <div style={{ width: `${progressPercent}%` }} className={`bg-green-600 h-4 rounded-full transition-all`}></div>
              </div>
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-6">
            {/* Pie Chart */}
            <div className="md:w-1/2 h-64 bg-white p-4 rounded-lg shadow">
              <h4 className="text-green-800 font-semibold mb-2">Expenses by Category</h4>
              {pieData.length === 0 ? (
                <p className="text-sm text-green-700">No expenses yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      label
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || CATEGORY_COLORS.UNSPECIFIED} />
                      ))}
                    </Pie>
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Expense List */}
            <div className="md:w-1/2 space-y-3">
              <h4 className="text-green-800 font-semibold mb-2">Expenses List</h4>
              {loading ? <p>Loading...</p> :
                expenses.length === 0 ? (
                  <div className="text-sm text-green-700">No expenses yet.</div>
                ) : (
                  expenses.map(exp => (
                    <div key={exp.id} className="flex items-center justify-between p-3 border rounded-lg bg-green-50 border-green-200">
                      <div>
                        <div className="text-sm font-medium text-green-900">{exp.category || 'UNSPECIFIED'} • {exp.type}</div>
                        <div className="text-xs text-green-700">{exp.description}</div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-lg font-semibold text-green-900">₹{exp.amount}</div>
                        <div className="text-xs text-green-700">{exp.expenseDate || exp.createdAt?.slice(0,10)}</div>
                        <button onClick={() => handleDelete(exp.id)} className="text-red-500 text-sm hover:underline">Delete</button>
                      </div>
                    </div>
                  ))
                )}
            </div>
          </div>

          {/* Add expense form */}
          <form onSubmit={handleAdd} className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <select name="category" value={form.category} onChange={handleChange} className="p-2 border rounded border-green-400 bg-green-50">
              <option value="TRANSPORT">Transport</option>
              <option value="FOOD">Food</option>
              <option value="ACCOMMODATION">Accommodation</option>
              <option value="ATTRACTION">Attraction</option>
              <option value="SHOPPING">Shopping</option>
              <option value="OTHER">Other</option>
            </select>

            <select name="type" value={form.type} onChange={handleChange} className="p-2 border rounded border-green-400 bg-green-50">
              <option value="ACTUAL">Actual</option>
              <option value="PLANNED">Planned</option>
            </select>

            <input name="amount" value={form.amount} onChange={handleChange} placeholder="Amount" className="p-2 border rounded border-green-400 bg-green-50" />
            <input name="expenseDate" value={form.expenseDate} onChange={handleChange} type="date" className="p-2 border rounded border-green-400 bg-green-50 md:col-span-1" />
            <input name="description" value={form.description} onChange={handleChange} placeholder="Description (optional)" className="p-2 border rounded border-green-400 bg-green-50 md:col-span-2" />
            <button className="bg-green-600 text-white p-2 rounded md:col-span-3 hover:bg-green-700 transition">Add Expense</button>
          </form>
        </>
      )}
    </div>
  );
}
