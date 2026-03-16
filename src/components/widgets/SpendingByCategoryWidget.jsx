'use client';

import { useState, useEffect } from 'react';

export default function SpendingByCategoryWidget() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/plaid/transactions');
        if (!res.ok) throw new Error('Failed to fetch transactions');
        const data = await res.json();

        const categoryMap = {};
        data.transactions?.forEach((tx) => {
          if (tx.amount > 0) {
            // Only count expenses (positive amounts)
            const category = tx.category?.[0] || 'Other';
            if (!categoryMap[category]) {
              categoryMap[category] = 0;
            }
            categoryMap[category] += tx.amount;
          }
        });

        const sorted = Object.entries(categoryMap)
          .map(([cat, amount]) => ({ category: cat, amount }))
          .sort((a, b) => b.amount - a.amount)
          .slice(0, 5);

        setCategories(sorted);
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
  if (categories.length === 0) {
    return <div className="text-sm text-gray-500">Connect a bank account to see spending</div>;
  }

  const total = categories.reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="space-y-3">
      {categories.map((cat) => {
        const percent = ((cat.amount / total) * 100).toFixed(0);
        return (
          <div key={cat.category}>
            <div className="flex justify-between items-center mb-1">
              <div className="text-sm font-medium text-gray-900 dark:text-white">{cat.category}</div>
              <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">${cat.amount.toFixed(2)}</div>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-[#E6AB6B] h-2 rounded-full"
                style={{ width: `${percent}%` }}
              />
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{percent}%</div>
          </div>
        );
      })}
    </div>
  );
}
