'use client';

import { useState, useEffect } from 'react';
import PlaidLink from '@/components/PlaidLink';

export default function SettingsModal({ isOpen, onClose }) {
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(null); // item_id of institution being refreshed
  const [showPlaidLink, setShowPlaidLink] = useState(false);

  // Fetch connected institutions on modal open
  useEffect(() => {
    if (!isOpen) return;

    const fetchAccounts = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/plaid/accounts');
        if (!res.ok) throw new Error('Failed to fetch accounts');
        const data = await res.json();
        setInstitutions(data.institutions || []);
      } catch (err) {
        console.error('Error fetching accounts:', err);
        setInstitutions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, [isOpen]);

  // Close handler
  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose?.();
  };

  const handleEscape = (e) => {
    if (e.key === 'Escape') onClose?.();
  };

  useEffect(() => {
    if (!isOpen) return;
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  // Refresh transaction data for a specific institution
  const handleRefresh = async (itemId) => {
    setRefreshing(itemId);
    try {
      const res = await fetch('/api/plaid/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_id: itemId }),
      });
      if (!res.ok) throw new Error('Failed to refresh');
      // Brief success feedback; in UI & Components epic, add a toast/notification
    } catch (err) {
      console.error('Refresh error:', err);
    } finally {
      setRefreshing(null);
    }
  };

  // Disconnect an institution
  const handleDisconnect = async (itemId) => {
    if (!confirm('Disconnect this account? Financy will no longer have access.')) return;

    try {
      const res = await fetch('/api/plaid/disconnect', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_id: itemId }),
      });
      if (!res.ok) throw new Error('Failed to disconnect');

      // Remove from local state
      setInstitutions(institutions.filter((inst) => inst.item_id !== itemId));
    } catch (err) {
      console.error('Disconnect error:', err);
    }
  };

  // Handle successful Plaid Link
  const handlePlaidSuccess = (itemId) => {
    setShowPlaidLink(false);
    // Re-fetch institutions to show the new one
    const fetchAccounts = async () => {
      try {
        const res = await fetch('/api/plaid/accounts');
        if (!res.ok) throw new Error('Failed to fetch accounts');
        const data = await res.json();
        setInstitutions(data.institutions || []);
      } catch (err) {
        console.error('Error fetching accounts:', err);
      }
    };
    fetchAccounts();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={handleBackdrop}
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 p-6 border-b border-gray-200 shrink-0">
          <h3 className="text-lg font-semibold">Settings</h3>
          <button
            onClick={onClose}
            aria-label="Close settings"
            className="text-gray-600 hover:text-gray-900"
          >
            ✕
          </button>
        </div>

        {/* Content - scrollable */}
        <div className="flex-1 overflow-y-auto p-6">
          <h4 className="text-sm font-semibold text-gray-700 mb-4">Connected Accounts</h4>

          {loading ? (
            <p className="text-sm text-gray-500">Loading...</p>
          ) : institutions.length === 0 ? (
            <p className="text-sm text-gray-500">No connected accounts</p>
          ) : (
            <div className="space-y-4">
              {institutions.map((institution) => (
                <div key={institution.item_id} className="border border-gray-200 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-2">{institution.institution_name}</h5>

                  {institution.accounts.length > 0 ? (
                    <div className="space-y-2 mb-3">
                      {institution.accounts.map((account) => (
                        <div key={account.account_id} className="text-sm text-gray-600">
                          <div className="flex justify-between">
                            <span>{account.name}</span>
                            <span className="font-medium">
                              ${account.balances.current?.toFixed(2) || '0.00'}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500">
                            {account.subtype || account.type}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500 mb-3">No accounts available</p>
                  )}

                  <div className="flex gap-2 text-xs">
                    <button
                      onClick={() => handleRefresh(institution.item_id)}
                      disabled={refreshing === institution.item_id}
                      className="flex-1 px-2 py-1 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 rounded text-gray-700"
                    >
                      {refreshing === institution.item_id ? 'Refreshing…' : 'Refresh'}
                    </button>
                    <button
                      onClick={() => handleDisconnect(institution.item_id)}
                      className="flex-1 px-2 py-1 bg-red-50 hover:bg-red-100 text-red-700 rounded"
                    >
                      Disconnect
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Connect another account */}
          {!showPlaidLink ? (
            <button
              onClick={() => setShowPlaidLink(true)}
              className="w-full px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 text-gray-700 mt-6"
            >
              + Connect Another Account
            </button>
          ) : (
            <div className="mt-6 p-3 bg-gray-50 rounded">
              <PlaidLink
                onSuccess={handlePlaidSuccess}
                onError={(msg) => console.error('[plaid] link error:', msg)}
              />
              <button
                onClick={() => setShowPlaidLink(false)}
                className="mt-2 text-xs text-gray-600 hover:text-gray-900"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Footer - sticky */}
        <div className="flex justify-end gap-2 p-6 border-t border-gray-200 bg-white shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-gray-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
