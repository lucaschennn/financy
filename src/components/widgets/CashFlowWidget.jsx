'use client';

import { useState, useEffect } from 'react';

export default function CashFlowWidget() {
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/plaid/transactions');
        if (!res.ok) throw new Error('Failed to fetch transactions');
        const data = await res.json();

        let totalIncome = 0;
        let totalExpenses = 0;

        data.transactions?.forEach((tx) => {
          if (tx.amount < 0) {
            // Negative = income (money in)
            totalIncome += Math.abs(tx.amount);
          } else {
            // Positive = expense (money out)
            totalExpenses += tx.amount;
          }
        });

        setIncome(totalIncome);
        setExpenses(totalExpenses);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div className="text-sm text-gray-500">Loading...</div>;
  if (error) return <div className="text-sm text-red-600">Error: {error}</div>;

  const netFlow = income - expenses;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded">
          <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Income</div>
          <div className="text-lg font-bold text-green-700 dark:text-green-400">${income.toFixed(2)}</div>
        </div>
        <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded">
          <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Expenses</div>
          <div className="text-lg font-bold text-red-700 dark:text-red-400">${expenses.toFixed(2)}</div>
        </div>
      </div>
      <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded border border-gray-200 dark:border-gray-700">
        <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Net Flow</div>
        <div className={`text-lg font-bold ${netFlow >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
          {netFlow >= 0 ? '+' : '-'}${Math.abs(netFlow).toFixed(2)}
        </div>
      </div>
    </div>
  );
}
