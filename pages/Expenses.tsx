
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Category, Expense } from '../types';
import { CATEGORY_COLORS } from '../constants';
import ExpenseModal from '../components/ExpenseModal';
import { formatCurrency } from '../services/currencyService';

const Expenses: React.FC = () => {
  const { expenses, currencyCode } = useApp();
  const [categoryFilter, setCategoryFilter] = useState<Category | 'All'>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredExpenses = expenses.filter(e => {
    return categoryFilter === 'All' || e.category === categoryFilter;
  });

  const exportToCSV = () => {
    const headers = ['Name', 'Type', 'Original Amount', 'Currency', `Converted (${currencyCode})`, 'Category', 'Date', 'Payment Method', 'Notes'];
    const rows = filteredExpenses.map(e => [
      e.name, e.type || 'expense', e.originalAmount, e.originalCurrency, e.amount, e.category, e.date, e.paymentMethod, e.notes || ''
    ]);
    const csvContent = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ledger_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">All transactions</h2>
          <p className="text-gray-500">Immutable audit trail of all multi-currency flows.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={exportToCSV}
            className="px-5 py-2.5 border border-gray-200 bg-white rounded-xl text-gray-700 font-bold hover:bg-gray-50 transition-colors flex items-center gap-2 shadow-sm"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            Export CSV
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-lg shadow-indigo-100"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
            New Record
          </button>
        </div>
      </div>

      {/* Category Chips Selection - Single Line & Scrollable */}
      <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-2 pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
        <button
          onClick={() => setCategoryFilter('All')}
          className={`shrink-0 whitespace-nowrap px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 border-2 ${
            categoryFilter === 'All'
              ? 'bg-gray-900 border-gray-900 text-white shadow-lg'
              : 'bg-white border-gray-100 text-gray-400 hover:border-gray-300'
          }`}
        >
          All Categories
        </button>
        {Object.values(Category).map(cat => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`shrink-0 whitespace-nowrap px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 border-2 ${
              categoryFilter === cat
                ? 'text-white shadow-lg'
                : 'bg-white border-gray-100 text-gray-400 hover:border-gray-300 grayscale opacity-60'
            }`}
            style={{ 
              backgroundColor: categoryFilter === cat ? CATEGORY_COLORS[cat] : undefined,
              borderColor: categoryFilter === cat ? CATEGORY_COLORS[cat] : undefined
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50/50 text-gray-400 uppercase text-[10px] font-black tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-8 py-5">Record</th>
                <th className="px-8 py-5">Category</th>
                <th className="px-8 py-5">Settlement</th>
                <th className="px-8 py-5">Valuation ({currencyCode})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredExpenses.map(expense => (
                <tr key={expense.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                       <div className={`w-3 h-3 rounded-full shadow-sm ring-4 ring-opacity-20 ${expense.type === 'income' ? 'bg-emerald-500 ring-emerald-500' : 'bg-rose-400 ring-rose-400'}`}></div>
                       <div>
                         <div className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{expense.name}</div>
                         <div className="text-xs text-gray-400 font-medium">{expense.notes || 'No supplementary data'}</div>
                       </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span 
                      className="px-3 py-1.5 rounded-lg text-[10px] font-black text-white uppercase tracking-tight shadow-sm"
                      style={{ backgroundColor: CATEGORY_COLORS[expense.category] }}
                    >
                      {expense.category}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="text-sm font-bold text-gray-900">{new Date(expense.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                    <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{expense.paymentMethod}</div>
                  </td>
                  <td className="px-8 py-6">
                    <div className={`font-black text-lg ${expense.type === 'income' ? 'text-emerald-600' : 'text-gray-900'}`}>
                      {expense.type === 'income' ? '+' : '-'}{formatCurrency(expense.amount, currencyCode)}
                    </div>
                    {expense.originalCurrency !== currencyCode && (
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className="text-[10px] font-black bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded uppercase tracking-tighter">
                          {expense.originalCurrency} Source
                        </span>
                        <span className="text-[10px] text-gray-400 font-bold">
                          {formatCurrency(expense.originalAmount, expense.originalCurrency)}
                        </span>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-8 py-32 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-200">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                      </div>
                      <div>
                        <p className="text-gray-900 font-bold">No Records Found</p>
                        <p className="text-gray-400 text-sm">No transactions match the selected category.</p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ExpenseModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
};

export default Expenses;
