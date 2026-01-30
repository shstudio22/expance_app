
import React, { useState, useEffect } from 'react';
import { Category, PaymentMethod, Expense, TransactionType } from '../types';
import { useApp } from '../context/AppContext';
import { suggestCategory } from '../services/geminiService';
import { SUPPORTED_CURRENCIES, CATEGORY_COLORS } from '../constants';
import { convertCurrency, formatCurrency, getSymbolForCode } from '../services/currencyService';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  editExpense?: Expense;
}

const CATEGORY_ICONS: Record<Category, React.ReactNode> = {
  [Category.FOOD]: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>,
  [Category.TRANSPORT]: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>,
  [Category.SHOPPING]: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>,
  [Category.HOUSING]: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
  [Category.ENTERTAINMENT]: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  [Category.HEALTH]: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>,
  [Category.UTILITIES]: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
  [Category.SALARY]: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  [Category.OTHER]: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" /></svg>,
};

const getNowString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const ExpenseModal: React.FC<ExpenseModalProps> = ({ isOpen, onClose, editExpense }) => {
  const { addExpense, updateExpense, currencyCode } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    type: 'expense' as TransactionType,
    originalAmount: '',
    originalCurrency: currencyCode,
    category: Category.OTHER,
    date: getNowString(),
    paymentMethod: PaymentMethod.DEBIT_CARD,
    notes: ''
  });
  const [isSuggesting, setIsSuggesting] = useState(false);

  useEffect(() => {
    if (editExpense) {
      setFormData({
        name: editExpense.name,
        type: editExpense.type || 'expense',
        originalAmount: editExpense.originalAmount.toString(),
        originalCurrency: editExpense.originalCurrency,
        category: editExpense.category,
        date: editExpense.date.includes('T') ? editExpense.date : `${editExpense.date}T12:00`,
        paymentMethod: editExpense.paymentMethod,
        notes: editExpense.notes || ''
      });
    } else {
      setFormData({
        name: '',
        type: 'expense',
        originalAmount: '',
        originalCurrency: currencyCode,
        category: Category.OTHER,
        date: getNowString(),
        paymentMethod: PaymentMethod.DEBIT_CARD,
        notes: ''
      });
    }
  }, [editExpense, isOpen, currencyCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(formData.originalAmount);
    if (isNaN(amountNum)) return;

    const data = {
      ...formData,
      amount: amountNum,
      originalAmount: amountNum,
      originalCurrency: currencyCode
    };

    if (editExpense) {
      updateExpense(editExpense.id, data);
    } else {
      addExpense(data);
    }
    onClose();
  };

  const handleBlurName = async () => {
    if (formData.name.length > 2 && formData.category === Category.OTHER) {
      setIsSuggesting(true);
      try {
        const suggested = await suggestCategory(formData.name);
        setFormData(prev => ({ ...prev, category: suggested }));
      } catch (err) {
        console.error("AI Category Suggestion failed", err);
      } finally {
        setIsSuggesting(false);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 transition-all animate-in fade-in duration-300">
      <div 
        className="bg-white w-full max-w-xl rounded-t-[2.5rem] sm:rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[95vh] animate-in slide-in-from-bottom duration-500"
      >
        {/* Header */}
        <div className={`px-8 pt-8 pb-10 text-white transition-colors duration-500 ${formData.type === 'income' ? 'bg-emerald-600' : 'bg-indigo-600'}`}>
          <div className="flex flex-col items-center">
            {/* Centered Bigger Toggle Buttons */}
            <div className="flex items-center gap-4 bg-black/10 p-1.5 rounded-full backdrop-blur-md mb-8">
              <button 
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: 'expense' }))}
                className={`px-10 py-3.5 rounded-full text-xs font-black uppercase tracking-[0.1em] transition-all duration-300 ${formData.type === 'expense' ? 'bg-white text-indigo-600 shadow-xl' : 'text-white/60 hover:text-white'}`}
              >
                Expense
              </button>
              <button 
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: 'income' }))}
                className={`px-10 py-3.5 rounded-full text-xs font-black uppercase tracking-[0.1em] transition-all duration-300 ${formData.type === 'income' ? 'bg-white text-emerald-600 shadow-xl' : 'text-white/60 hover:text-white'}`}
              >
                Income
              </button>
            </div>
            
            {/* Amount Input Section - Centered */}
            <div className="flex items-center justify-center gap-3 w-full">
              <span className="text-5xl font-black opacity-80">{getSymbolForCode(currencyCode)}</span>
              <input 
                type="number"
                step="0.01"
                placeholder="0.00"
                autoFocus
                className="bg-transparent text-6xl sm:text-7xl font-black placeholder:text-white/20 outline-none w-full max-w-[320px] border-none focus:ring-0 p-0 text-center"
                value={formData.originalAmount}
                onChange={e => setFormData({ ...formData, originalAmount: e.target.value })}
              />
            </div>
            <p className="mt-2 text-xs font-bold text-white/50 uppercase tracking-[0.2em]">Transaction Value (BDT)</p>
          </div>
        </div>

        {/* Content Scroll Area */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto no-scrollbar p-8 space-y-8">
          {/* Main Info */}
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Description</label>
              <input
                type="text"
                required
                placeholder="What was this for?"
                className="w-full text-xl font-bold bg-transparent border-b-2 border-gray-100 focus:border-indigo-500 outline-none pb-2 transition-all placeholder:text-gray-200"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                onBlur={handleBlurName}
              />
            </div>

            {/* Category Grid */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Category</label>
                {isSuggesting && (
                   <div className="flex items-center gap-1.5 px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[9px] font-black uppercase animate-pulse">
                     <svg className="w-3 h-3 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                     AI Thinking
                   </div>
                )}
              </div>
              <div className="grid grid-cols-3 gap-3">
                {Object.values(Category).map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFormData({ ...formData, category: cat })}
                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${
                      formData.category === cat 
                        ? 'border-indigo-600 bg-indigo-50/50 shadow-sm' 
                        : 'border-transparent bg-gray-50 hover:bg-gray-100 text-gray-400 grayscale hover:grayscale-0'
                    }`}
                  >
                    <div 
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm transition-transform ${formData.category === cat ? 'scale-110' : ''}`}
                      style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                    >
                      {CATEGORY_ICONS[cat]}
                    </div>
                    <span className={`text-[10px] font-bold text-center leading-tight ${formData.category === cat ? 'text-indigo-900' : 'text-gray-500'}`}>{cat}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Extra Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-gray-50">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                  Date & Time {!editExpense && "(Fixed to Current)"}
                </label>
                <input
                  type="datetime-local"
                  required
                  disabled={!editExpense}
                  className={`w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-bold text-gray-700 focus:ring-2 focus:ring-indigo-500 ${!editExpense ? 'opacity-60 cursor-not-allowed' : ''}`}
                  value={formData.date}
                  onChange={e => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Method</label>
                <select
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-bold text-gray-700 focus:ring-2 focus:ring-indigo-500 appearance-none cursor-pointer"
                  value={formData.paymentMethod}
                  onChange={e => setFormData({ ...formData, paymentMethod: e.target.value as PaymentMethod })}
                >
                  {Object.values(PaymentMethod).map(method => (
                    <option key={method} value={method}>{method}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Private Notes (Optional)</label>
              <textarea
                placeholder="Add some context..."
                className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl font-medium text-gray-700 focus:ring-2 focus:ring-indigo-500 placeholder:text-gray-300 resize-none h-24"
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-8 bg-gray-50/50 border-t border-gray-100 flex gap-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-4 text-gray-500 font-bold hover:bg-gray-100 rounded-2xl transition-colors uppercase text-xs tracking-widest"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className={`flex-[2] py-4 text-white font-black rounded-2xl shadow-xl transition-all transform active:scale-95 uppercase text-xs tracking-[0.2em] ${
              formData.type === 'income' 
                ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' 
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'
            }`}
          >
            {editExpense ? 'Update Entry' : 'Post Transaction'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExpenseModal;
