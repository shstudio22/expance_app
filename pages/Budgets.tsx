
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Category } from '../types';
import { CATEGORY_COLORS } from '../constants';

const Budgets: React.FC = () => {
  const { expenses, budgets, updateBudget, currency } = useApp();
  const [editingBudget, setEditingBudget] = useState<{ category: Category; limit: string } | null>(null);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const getUsage = (cat: Category) => {
    return expenses
      .filter(e => {
        const d = new Date(e.date);
        return e.category === cat && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((sum, e) => sum + e.amount, 0);
  };

  const handleSave = () => {
    if (editingBudget) {
      updateBudget(editingBudget.category, parseFloat(editingBudget.limit) || 0);
      setEditingBudget(null);
    }
  };

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <header>
        <h2 className="text-3xl font-bold tracking-tight text-gray-900">Budgets</h2>
        <p className="text-gray-500">Plan your spending and stay on track.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.values(Category).map(cat => {
          const budget = budgets.find(b => b.category === cat)?.limit || 0;
          const usage = getUsage(cat);
          const percent = budget > 0 ? (usage / budget) * 100 : 0;
          const isOver = usage > budget && budget > 0;

          return (
            <div key={cat} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col h-full">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white" style={{ backgroundColor: CATEGORY_COLORS[cat] }}>
                    {cat.charAt(0)}
                  </div>
                  <h4 className="font-bold text-gray-900">{cat}</h4>
                </div>
                <button 
                  onClick={() => setEditingBudget({ category: cat, limit: budget.toString() })}
                  className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                </button>
              </div>

              <div className="flex justify-between items-end mb-2">
                <div>
                  <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Spent</div>
                  <div className="text-lg font-bold text-gray-900">{currency}{usage.toFixed(2)}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Budget</div>
                  <div className="text-lg font-bold text-gray-900">{currency}{budget.toLocaleString()}</div>
                </div>
              </div>

              <div className="flex-1 min-h-[40px] flex items-center">
                <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-700 ${isOver ? 'bg-red-500' : 'bg-indigo-500'}`}
                    style={{ width: `${Math.min(percent, 100)}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-between items-center text-xs">
                <span className={`${isOver ? 'text-red-500' : 'text-gray-500'} font-medium`}>
                  {isOver ? 'Over Limit!' : `${percent.toFixed(0)}% used`}
                </span>
                <span className="text-gray-400">
                  {budget > 0 ? `${currency}${(budget - usage).toFixed(2)} left` : 'No budget set'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {editingBudget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl">
            <h3 className="text-2xl font-bold mb-2">Set Budget</h3>
            <p className="text-gray-500 mb-6 uppercase text-xs tracking-widest font-bold">Category: {editingBudget.category}</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Limit ({currency})</label>
                <input 
                  type="number" 
                  autoFocus
                  className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 text-xl font-bold"
                  value={editingBudget.limit}
                  onChange={e => setEditingBudget({ ...editingBudget, limit: e.target.value })}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setEditingBudget(null)}
                  className="flex-1 py-4 text-gray-600 font-bold hover:bg-gray-50 rounded-2xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  className="flex-1 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-colors"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budgets;
