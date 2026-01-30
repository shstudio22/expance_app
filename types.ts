
export enum Category {
  FOOD = 'Food & Dining',
  TRANSPORT = 'Transport',
  SHOPPING = 'Shopping',
  HOUSING = 'Housing',
  ENTERTAINMENT = 'Entertainment',
  HEALTH = 'Health',
  UTILITIES = 'Utilities',
  SALARY = 'Salary',
  OTHER = 'Other'
}

export enum PaymentMethod {
  CASH = 'Cash',
  CREDIT_CARD = 'Credit Card',
  DEBIT_CARD = 'Debit Card',
  TRANSFER = 'Bank Transfer',
  OTHER = 'Other'
}

export type TransactionType = 'income' | 'expense';

export interface Expense {
  id: string;
  name: string;
  type: TransactionType;
  amount: number; // This is always in the user's base currency
  originalAmount: number; // The amount entered by the user
  originalCurrency: string; // The currency code entered by the user
  category: Category;
  date: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  isRecurring?: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  username: string; // Added for login management
  password?: string; // Added for local storage persistence of custom password
  currency: string; // The user's preferred base currency symbol (e.g., "$")
  currencyCode: string; // The user's preferred base currency code (e.g., "USD")
  isLoggedIn: boolean;
  rememberMe?: boolean; // Added to track session persistence preference
  profilePhoto?: string; // Base64 encoded string for profile picture
}

// Budget interface defines monthly spending limits per category
export interface Budget {
  category: Category;
  limit: number;
}

export interface AppState {
  expenses: Expense[];
  user: User;
  budgets: Budget[];
}
