
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORY_COLORS, SUPPORTED_CURRENCIES } from '../constants';
import { getFinancialInsights } from '../services/geminiService';
import { formatCurrency, getSymbolForCode } from '../services/currencyService';

const Dashboard: React.FC = () => {
  const { expenses, currencyCode, setBaseCurrency } = useApp();
  const [insights, setInsights] = useState<string[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  const totalIncome = expenses
    .filter(e => e.type === 'income')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalExpense = expenses
    .filter(e => e.type === 'expense')
    .reduce((sum, e) => sum + e.amount, 0);

  const currentBalance = totalIncome - totalExpense;

  useEffect(() => {
    const fetchInsights = async () => {
      if (expenses.length === 0) return;

      // 1. Check local storage cache first
      const cachedData = localStorage.getItem('spendwise_ai_insights');
      const now = Date.now();
      
      if (cachedData) {
        const { data, timestamp, count } = JSON.parse(cachedData);
        
        // Cooldown: Don't refresh if it's been less than 15 minutes 
        // AND the expense count hasn't changed.
        const COOLDOWN_MS = 15 * 60 * 1000;
        const isFresh = (now - timestamp) < COOLDOWN_MS;
        const isSameCount = count === expenses.length;

        if (isFresh && isSameCount) {
          setInsights(data);
          setLastUpdated(timestamp);
          return;
        }
      }

      // 2. If no cache or cache is stale/invalid, fetch from API
      setLoadingInsights(true);
      const res = await getFinancialInsights(expenses);
      
      // 3. Update state and cache
      setInsights(res);
      const updateTime = Date.now();
      setLastUpdated(updateTime);
      localStorage.setItem('spendwise_ai_insights', JSON.stringify({
        data: res,
        timestamp: updateTime,
        count: expenses.length
      }));
      setLoadingInsights(false);
    };

    fetchInsights();
  }, [expenses.length]);

  const handleCurrencySwap = () => {
    const currentIndex = SUPPORTED_CURRENCIES.findIndex(c => c.code === currencyCode);
    const nextIndex = (currentIndex + 1) % SUPPORTED_CURRENCIES.length;
    const nextCurrency = SUPPORTED_CURRENCIES[nextIndex];
    setBaseCurrency(nextCurrency.code, nextCurrency.symbol);
  };

  return (
    <div className="space-y-8 pb-24 md:pb-6">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">Overview</h2>
          <p className="text-gray-500">
            Track your wealth in <span className="text-indigo-600 font-semibold">{getSymbolForCode(currencyCode)} {currencyCode}</span>
          </p>
        </div>
        <button 
          onClick={handleCurrencySwap}
          className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md hover:bg-gray-50 transition-all group active:scale-95"
          title="Swap Base Currency"
        >
          <div className="p-1.5 bg-indigo-50 rounded-lg text-indigo-600 group-hover:rotate-180 transition-transform duration-500">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </div>
          <span className="text-sm font-bold text-gray-700 hidden sm:inline">Swap Base</span>
          <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md flex items-center gap-1">
            <span className="text-lg leading-none">{getSymbolForCode(currencyCode)}</span>
            <span>{currencyCode}</span>
          </span>
        </button>
      </header>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Balance Card */}
        <div className="bg-gray-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden group border border-gray-800">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
            <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.82v-1.91c-1.57-.31-3.04-1.12-4.14-2.29l1.41-1.41c.82.88 1.95 1.5 3.19 1.76l.16-1.55c-1.94-.36-3.41-1.34-3.41-3.26 0-1.84 1.34-3.05 3.39-3.41V6h2.82v1.9c1.37.28 2.65.92 3.63 1.84l-1.41 1.41c-.69-.64-1.57-1.1-2.61-1.32l-.16 1.55c2.1.39 3.41 1.33 3.41 3.26 0 2.1-1.63 3.23-3.41 3.45z"/></svg>
          </div>
          <div className="flex justify-between items-start">
            <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-2">Net Worth</p>
            <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-gray-400 uppercase font-bold tracking-tighter">
              {getSymbolForCode(currencyCode)} {currencyCode}
            </span>
          </div>
          <div className="text-5xl font-black truncate leading-tight">
            {formatCurrency(currentBalance, currencyCode)}
          </div>
          <div className="mt-6 flex items-center gap-2 text-xs font-bold px-3 py-1 bg-white/10 rounded-full w-fit">
            <div className={`w-2 h-2 rounded-full ${currentBalance >= 0 ? 'bg-emerald-400' : 'bg-rose-400'} animate-pulse`}></div>
            <span className={currentBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
              {currentBalance >= 0 ? 'Surplus Standing' : 'Deficit Detected'}
            </span>
          </div>
        </div>

        {/* Income Card */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7 7 7M12 3v18" /></svg>
              </div>
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Inflows</p>
            </div>
            <div className="text-4xl font-black text-emerald-600 truncate">
              {formatCurrency(totalIncome, currencyCode)}
            </div>
          </div>
          <div className="mt-4 text-xs text-gray-400 italic font-medium">Auto-converted to your base</div>
        </div>

        {/* Expense Card */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-rose-50 rounded-lg text-rose-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 14l-7 7-7-7M12 21V3" /></svg>
              </div>
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Outflows</p>
            </div>
            <div className="text-4xl font-black text-rose-600 truncate">
              {formatCurrency(totalExpense, currencyCode)}
            </div>
          </div>
          <div className="mt-4 text-xs text-gray-400 italic font-medium">All currencies normalized</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity Mini List */}
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h3 className="text-lg font-bold text-gray-900">Recent Transactions</h3>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Live Ledger</span>
          </div>
          <div className="divide-y divide-gray-50 flex-1 overflow-auto max-h-[500px] no-scrollbar">
            {expenses.slice(0, 10).map(transaction => (
              <div key={transaction.id} className="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-lg font-black shadow-inner"
                    style={{ backgroundColor: CATEGORY_COLORS[transaction.category] }}
                  >
                    {transaction.category.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{transaction.name}</div>
                    <div className="text-xs text-gray-500 font-medium">{transaction.date} • {transaction.paymentMethod}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`font-black text-lg ${transaction.type === 'income' ? 'text-emerald-600' : 'text-gray-900'}`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount, currencyCode)}
                  </div>
                  {transaction.originalCurrency !== currencyCode && (
                    <div className="text-[10px] text-indigo-500 font-bold uppercase tracking-tighter">
                      Original: {formatCurrency(transaction.originalAmount, transaction.originalCurrency)}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {expenses.length === 0 && (
              <div className="p-20 text-center text-gray-400 italic">No activity yet. Your ledger is waiting!</div>
            )}
          </div>
        </div>

        {/* AI Insights Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 overflow-hidden h-fit flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-lg shadow-indigo-100 ring-4 ring-indigo-50">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">AI Wallet Advisor</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Machine Insights</p>
              </div>
            </div>
            {lastUpdated && (
              <div className="text-[9px] text-gray-300 font-bold uppercase">
                Last: {new Date(lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            )}
          </div>
          
          <div className="space-y-4">
            {loadingInsights ? (
              <div className="space-y-4 animate-pulse">
                {[1,2,3].map(i => <div key={i} className="h-24 bg-gray-50 rounded-2xl"></div>)}
              </div>
            ) : (
              insights.map((insight, idx) => (
                <div key={idx} className="flex gap-4 p-5 bg-gray-50 rounded-2xl border border-transparent hover:border-indigo-100 hover:bg-white transition-all shadow-sm">
                  <div className="text-indigo-600 font-black text-xl leading-none pt-1">{idx + 1}</div>
                  <p className="text-sm text-gray-700 leading-relaxed font-medium">{insight}</p>
                </div>
              ))
            )}
            {insights.length === 0 && !loadingInsights && (
              <p className="text-center text-gray-400 text-sm py-10 px-6 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-100">
                Log more multi-currency data to unlock personalized AI strategy.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
