import React, { useState } from 'react';
import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLakhCrore, formatPKR } from '../utils/format';
import { ExpenseCategory } from '../types';
import { PageHeaderBanner } from '../components/PageHeaderBanner';

const CATEGORIES: ExpenseCategory[] = [
  'Office & Godown Rent',
  'Staff Salaries',
  'Electricity & Utilities',
  'Mechanic Petrol & Travel',
  'Marketing & Misc',
];

export const DailyExpensesPage: React.FC = () => {
  const { state, addExpense, deleteExpense } = useApp();
  const [category, setCategory] = useState<ExpenseCategory>('Mechanic Petrol & Travel');
  const [description, setDescription] = useState('');
  const [amountPkr, setAmountPkr] = useState(12000);
  const [paidBy, setPaidBy] = useState('Haji Imran Ashraf');

  const totalExpenses = state.expenses.reduce((s, e) => s + e.amountPkr, 0);

  const categoryTotals = CATEGORIES.map((cat) => ({
    category: cat,
    amount: state.expenses
      .filter((e) => e.category === cat)
      .reduce((sum, e) => sum + e.amountPkr, 0),
  })).sort((a, b) => b.amount - a.amount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || amountPkr <= 0) return;
    addExpense({
      date: new Date().toISOString().split('T')[0],
      category,
      description: description.trim(),
      amountPkr: Number(amountPkr),
      paidBy,
    });
    setDescription('');
    setAmountPkr(5000);
  };

  return (
    <div>
      <PageHeaderBanner
        partTag="PART 6 • DAILY EXPENSE BOOK"
        urduSubtitle="Daily Operating Ledger — Rent, Salaries, Electricity & Fuel"
        title="Daily Expense Book (Daily Ledger)"
        description="Log daily office and warehouse rent, staff salaries, electricity bills, and technician travel allowances so your Owner Dashboard always reflects 100% accurate monthly net profit."
        actions={
          <div className="rounded-xl bg-rose-500/20 px-4 py-2 text-right ring-1 ring-rose-400/35 tabular-nums">
            <div className="text-[10px] font-extrabold uppercase text-rose-200">Monthly Total</div>
            <div className="font-display text-base font-extrabold text-white">
              {formatLakhCrore(totalExpenses)}
            </div>
          </div>
        }
        keyPoints={[
          {
            label: '1. What You Enter',
            title: 'Daily Operating Overheads',
            detail:
              'Record warehouse/office rent, monthly staff payroll, industrial power bills, technician fuel, and showroom costs.',
            accent: 'amber',
          },
          {
            label: '2. Auto Profit Link',
            title: 'Deducted Live From Profit',
            detail:
              'Every expense logged here is automatically deducted from the Boss Dashboard Net Profit calculation.',
            accent: 'emerald',
          },
          {
            label: '3. Owner Privacy',
            title: 'Restricted to Owner Login',
            detail:
              'Protected by strict Firestore rules — staff roles cannot view company payroll, rent, or financial ledgers.',
            accent: 'blue',
          },
        ]}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5 tabular-nums">
        {categoryTotals.map((ct) => {
          const pct = totalExpenses > 0 ? Math.round((ct.amount / totalExpenses) * 100) : 0;
          return (
            <div key={ct.category} className="dubai-card rounded-2xl p-4">
              <div className="truncate text-[11px] font-bold text-slate-400">{ct.category}</div>
              <div className="font-display mt-1 text-lg font-extrabold text-white">
                {formatLakhCrore(ct.amount)}
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-rose-500" style={{ width: `${pct}%` }} />
              </div>
              <div className="mt-1 text-[10px] font-semibold text-slate-400">
                {pct}% of total spend
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="dubai-card h-fit rounded-2xl p-5 lg:col-span-4">
          <div className="flex items-center gap-2 text-white">
            <BookOpen className="h-5 w-5 text-amber-400" />
            <h2 className="font-display text-base font-extrabold">Write New Daily Expense</h2>
          </div>
          <div className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-300">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm font-medium"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-[#0b1222]">
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300">Expense Description</label>
              <input
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Diesel for Faisalabad delivery van"
                className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300">Amount (PKR)</label>
              <input
                type="number"
                min={1}
                required
                value={amountPkr}
                onChange={(e) => setAmountPkr(Number(e.target.value))}
                className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm font-bold tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300">Paid By</label>
              <input
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold"
            >
              <Plus className="h-4 w-4" />
              Save to Daily Ledger
            </button>
          </div>
        </form>

        <div className="dubai-card overflow-hidden rounded-2xl lg:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.03] text-xs font-extrabold uppercase text-amber-300/80">
                <tr>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Category &amp; Details</th>
                  <th className="px-4 py-3.5">Paid By</th>
                  <th className="px-4 py-3.5 text-right">Amount (PKR)</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {state.expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-white/[0.03]">
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-400 tabular-nums">
                      {exp.date}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-white">{exp.description}</div>
                      <span className="mt-0.5 inline-block rounded-full bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                        {exp.category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-300">{exp.paidBy}</td>
                    <td className="px-4 py-3.5 text-right font-extrabold text-rose-400 tabular-nums">
                      {formatPKR(exp.amountPkr)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => deleteExpense(exp.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                        title="Delete entry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
