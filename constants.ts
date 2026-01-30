
import { Category, Expense, PaymentMethod } from './types';

export const SUPPORTED_CURRENCIES = [
  { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'PKR', symbol: 'Rs', name: 'Pakistani Rupee' },
];

export const INITIAL_EXPENSES: Expense[] = [];

export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.FOOD]: '#F87171',
  [Category.TRANSPORT]: '#60A5FA',
  [Category.SHOPPING]: '#F472B6',
  [Category.HOUSING]: '#A78BFA',
  [Category.ENTERTAINMENT]: '#FBBF24',
  [Category.HEALTH]: '#34D399',
  [Category.UTILITIES]: '#94A3B8',
  [Category.SALARY]: '#10B981',
  [Category.OTHER]: '#CBD5E1'
};
