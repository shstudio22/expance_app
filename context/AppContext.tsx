
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Expense, User, Category, Budget } from '../types';
import { INITIAL_EXPENSES } from '../constants';
import { convertCurrency } from '../services/currencyService';

interface AppContextType {
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  updateExpense: (id: string, expense: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  clearAllData: () => void;
  user: User;
  setUser: (user: User) => void;
  logout: () => void;
  currency: string;
  currencyCode: string;
  setBaseCurrency: (code: string, symbol: string) => void;
  budgets: Budget[];
  updateBudget: (category: Category, limit: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const [user, setUser] = useState<User>(() => {
    const saved = localStorage.getItem('user');
    if (saved) {
      const parsedUser = JSON.parse(saved) as User;
      if (parsedUser.isLoggedIn && !parsedUser.rememberMe) {
        return { ...parsedUser, isLoggedIn: false };
      }
      return parsedUser;
    }
    return { 
      id: '1', 
      name: 'Sabbir', 
      email: 'shuid44@spendwise.ai', 
      username: 'shuid44',
      password: 'sabbir323#@',
      currency: '৳', 
      currencyCode: 'BDT',
      isLoggedIn: false,
      rememberMe: false
    };
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('budgets');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('budgets', JSON.stringify(budgets));
  }, [budgets]);

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    const newExpense = { ...expense, id: Math.random().toString(36).substr(2, 9) };
    setExpenses(prev => [newExpense, ...prev]);
  };

  const updateExpense = (id: string, updated: Partial<Expense>) => {
    setExpenses(prev => prev.map(e => e.id === id ? { ...e, ...updated } : e));
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const clearAllData = () => {
    // 1. Clear State
    setExpenses([]);
    setBudgets([]);
    
    // 2. Clear LocalStorage Explicitly to ensure persistence
    localStorage.setItem('expenses', '[]');
    localStorage.setItem('budgets', '[]');
    localStorage.removeItem('spendwise_ai_insights');
  };

  const logout = () => {
    setUser(prev => ({ ...prev, isLoggedIn: false }));
  };

  const setBaseCurrency = (code: string, symbol: string) => {
    const updatedExpenses = expenses.map(e => ({
      ...e,
      amount: convertCurrency(e.originalAmount, e.originalCurrency, code)
    }));
    
    setExpenses(updatedExpenses);
    setUser(prev => ({ ...prev, currencyCode: code, currency: symbol }));
  };

  const updateBudget = (category: Category, limit: number) => {
    setBudgets(prev => {
      const existingIndex = prev.findIndex(b => b.category === category);
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = { category, limit };
        return next;
      }
      return [...prev, { category, limit }];
    });
  };

  return (
    <AppContext.Provider value={{ 
      expenses, addExpense, updateExpense, deleteExpense, clearAllData,
      user, setUser, logout,
      currency: user.currency, 
      currencyCode: user.currencyCode,
      setBaseCurrency,
      budgets,
      updateBudget
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
