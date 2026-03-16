'use client';

import { useState, useEffect } from 'react';

export default function NetWorthWidget() {
  const [netWorth, setNetWorth] = useState(null);
  const [assets, setAssets] = useState(0);
  const [liabilities, setLiabilities] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/plaid/accounts');
        if (!res.ok) throw new Error('Failed to fetch accounts');
        const data = await res.json();

        let totalAssets = 0;
        let totalLiabilities = 0;

        data.institutions?.forEach((inst) => {
          inst.accounts?.forEach((account) => {
            const balance = account.balances?.current || 0;
            // Credit cards and loans are liabilities
            if (account.type === 'credit' || account.subtype?.includes('loan')) {
              totalLiabilities += Math.abs(balance);
            } else {
              totalAssets += balance;
            }
          });
        });

        setAssets(totalAssets);
        setLiabilities(totalLiabilities);
        setNetWorth(totalAssets - totalLiabilities);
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
  if (netWorth === null) {
    return <div className="text-sm text-gray-500">Connect a bank account to see your net worth</div>;
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Net Worth</div>
        <div className={`text-2xl font-bold ${netWorth >= 0 ? 'text-[#2B85B1] dark:text-[#4ca5d9]' : 'text-red-600 dark:text-red-400'}`}>
          ${netWorth?.toFixed(2) || '0.00'}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-green-50 dark:bg-green-900/20 p-2 rounded">
          <div className="text-gray-600 dark:text-gray-400">Assets</div>
          <div className="font-semibold text-green-700 dark:text-green-400">${assets?.toFixed(2) || '0.00'}</div>
        </div>
        <div className="bg-red-50 dark:bg-red-900/20 p-2 rounded">
          <div className="text-gray-600 dark:text-gray-400">Liabilities</div>
          <div className="font-semibold text-red-700 dark:text-red-400">${liabilities?.toFixed(2) || '0.00'}</div>
        </div>
      </div>
    </div>
  );
}
