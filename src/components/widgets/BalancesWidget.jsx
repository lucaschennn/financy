'use client';

import { useState, useEffect } from 'react';

export default function BalancesWidget() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/plaid/accounts');
        if (!res.ok) throw new Error('Failed to fetch accounts');
        const data = await res.json();
        const allAccounts = [];
        data.institutions?.forEach((inst) => {
          inst.accounts?.forEach((acc) => {
            allAccounts.push({
              ...acc,
              institution_name: inst.institution_name,
            });
          });
        });
        setAccounts(allAccounts);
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
  if (accounts.length === 0) {
    return <div className="text-sm text-gray-500">Connect a bank account to see your balances</div>;
  }

  return (
    <div className="space-y-2">
      {accounts.map((account) => (
        <div key={account.account_id} className="flex justify-between items-center text-sm">
          <div>
            <div className="font-medium text-gray-900 dark:text-white">{account.name}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{account.institution_name}</div>
          </div>
          <div className="font-semibold text-[#2B85B1] dark:text-[#4ca5d9]">
            ${account.balances?.current?.toFixed(2) || '0.00'}
          </div>
        </div>
      ))}
    </div>
  );
}
