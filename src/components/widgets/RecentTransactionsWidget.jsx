'use client';

import { useState, useEffect } from 'react';

export default function RecentTransactionsWidget() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/plaid/transactions');
        if (!res.ok) throw new Error('Failed to fetch transactions');
        const data = await res.json();
        // Take latest 10
        setTransactions(data.transactions?.slice(0, 10) || []);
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
  if (transactions.length === 0) {
    return <div className="text-sm text-gray-500">Connect a bank account to see transactions</div>;
  }

  return (
    <div className="space-y-2">
      {transactions.map((tx) => (
        <div key={tx.transaction_id} className="flex justify-between items-start text-sm border-b border-gray-200 dark:border-gray-700 pb-2">
          <div className="flex-1">
            <div className="font-medium text-gray-900 dark:text-white">{tx.name || 'Transfer'}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{new Date(tx.date).toLocaleDateString()}</div>
          </div>
          <div className={`font-semibold text-right ${tx.amount >= 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
            {tx.amount >= 0 ? '-' : '+'}${Math.abs(tx.amount).toFixed(2)}
          </div>
        </div>
      ))}
    </div>
  );
}
