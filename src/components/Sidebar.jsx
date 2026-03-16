'use client';

import { useState, useEffect } from 'react';
import { useDarkMode } from '@/lib/useDarkMode';
import { useEditMode } from '@/lib/EditModeContext';
import PlaidLink from '@/components/PlaidLink';

export default function Sidebar() {
  const { editMode, setEditMode } = useEditMode();
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showPlaidModal, setShowPlaidModal] = useState(false);
  const [showManageModal, setShowManageModal] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [disconnecting, setDisconnecting] = useState(null);
  const { isDark, toggleDarkMode, mounted } = useDarkMode();

  // Fetch institutions on mount
  useEffect(() => {
    const fetchInstitutions = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/plaid/accounts');
        if (!res.ok) throw new Error('Failed to fetch accounts');
        const data = await res.json();
        setInstitutions(data.institutions || []);
      } catch (err) {
        console.error('Error fetching institutions:', err);
        setInstitutions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchInstitutions();
  }, []);

  const handlePlaidSuccess = (itemId) => {
    // Re-fetch institutions list to show the newly added institution
    const fetchInstitutions = async () => {
      try {
        const res = await fetch('/api/plaid/accounts');
        if (!res.ok) throw new Error('Failed to fetch accounts');
        const data = await res.json();
        const newInstitutions = data.institutions || [];
        setInstitutions(newInstitutions);

        // Find and display the newly connected institution
        const newInstitution = newInstitutions.find((inst) => inst.item_id === itemId);
        if (newInstitution) {
          setSuccessMessage(newInstitution);
          // Auto-close success message after 4 seconds
          setTimeout(() => {
            setSuccessMessage(null);
            setShowPlaidModal(false);
          }, 4000);
        }
      } catch (err) {
        console.error('Error fetching institutions:', err);
        setShowPlaidModal(false);
      }
    };
    fetchInstitutions();
  };

  const handleDisconnect = async (itemId) => {
    if (!confirm('Disconnect this account? Financy will no longer have access.')) return;

    setDisconnecting(itemId);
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
    } finally {
      setDisconnecting(null);
    }
  };

  if (!mounted) return null;

  return (
    <>
      {/* Mobile hamburger button - visible only on mobile */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-40 p-2 rounded-lg bg-gray-200 dark:bg-gray-700 lg:hidden"
        aria-label="Toggle sidebar"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      {/* Mobile overlay - closes sidebar when clicked */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-white dark:bg-[#111d33] border-r border-gray-200 dark:border-gray-700 flex flex-col z-40 transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-[#2B85B1] to-[#1e5a7a]">
          <h1 className="text-2xl font-bold text-white">
            Financy
          </h1>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-6 space-y-2 overflow-y-auto">
          <a
            href="#"
            className="block px-4 py-2 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            Dashboard
          </a>

          {/* Edit Mode Toggle */}
          <button
            onClick={() => setEditMode(!editMode)}
            className={`w-full text-left px-4 py-2 rounded-lg font-medium transition ${
              editMode
                ? 'bg-[#2B85B1] text-white hover:bg-[#1e5a7a]'
                : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            {editMode ? '✓ Done Editing' : '✏️ Edit Layout'}
          </button>
        </nav>

        {/* Institutions Section */}
        <div className="border-t border-gray-200 dark:border-gray-700 p-6 space-y-3">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Connected Accounts
          </h3>

          {loading ? (
            <p className="text-xs text-gray-500">Loading...</p>
          ) : institutions.length === 0 ? (
            <p className="text-xs text-gray-500">No accounts connected</p>
          ) : (
            <div className="space-y-2">
              {institutions.map((institution) => (
                <div
                  key={institution.item_id}
                  className="text-sm px-2 py-1 bg-gray-50 dark:bg-gray-800 rounded text-gray-700 dark:text-gray-200"
                >
                  {institution.institution_name}
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2 pt-2">
            {/* Manage Accounts Button */}
            {institutions.length > 0 && (
              <button
                onClick={() => setShowManageModal(true)}
                className="w-full px-3 py-2 bg-[#E6AB6B]/10 hover:bg-[#E6AB6B]/20 dark:bg-[#E6AB6B]/10 dark:hover:bg-[#E6AB6B]/20 text-[#771851] dark:text-[#E6AB6B] rounded-lg text-sm font-medium transition"
              >
                🔧 Manage Accounts
              </button>
            )}

            {/* Add Account Button */}
            <button
              onClick={() => setShowPlaidModal(true)}
              className="w-full px-3 py-2 bg-[#2B85B1] hover:bg-[#1e5a7a] text-white rounded-lg text-sm font-medium transition"
            >
              + Add Account
            </button>
          </div>
        </div>

        {/* Dark Mode Toggle */}
        <div className="border-t border-gray-200 dark:border-gray-700 p-6">
          <button
            onClick={toggleDarkMode}
            className="w-full px-3 py-2 flex items-center justify-between rounded-lg bg-[#D5DFF1]/50 dark:bg-[#2B85B1]/20 text-gray-700 dark:text-gray-200 hover:bg-[#D5DFF1] dark:hover:bg-[#2B85B1]/30 transition text-sm font-medium"
          >
            <span>{isDark ? '🌙 Dark' : '☀️ Light'}</span>
          </button>
        </div>
      </aside>

      {/* Plaid Modal Overlay */}
      {showPlaidModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg w-full max-w-md mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {successMessage ? 'Account Connected!' : 'Connect Bank Account'}
              </h3>
              <button
                onClick={() => {
                  setShowPlaidModal(false);
                  setSuccessMessage(null);
                }}
                className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            {successMessage ? (
              <div className="space-y-4">
                <div className="bg-[#D5DFF1]/30 dark:bg-[#2B85B1]/20 border border-[#2B85B1]/30 dark:border-[#2B85B1]/50 rounded-lg p-4">
                  <p className="text-sm font-semibold text-[#2B85B1] dark:text-[#4ca5d9] mb-3">
                    ✓ {successMessage.institution_name} connected successfully
                  </p>

                  {successMessage.accounts && successMessage.accounts.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
                        Accounts:
                      </p>
                      {successMessage.accounts.map((account) => (
                        <div
                          key={account.account_id}
                          className="text-xs text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 rounded p-2"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-medium">{account.name}</span>
                            <span className="text-[#2B85B1] dark:text-[#4ca5d9] font-semibold">
                              ${account.balances.current?.toFixed(2) || '0.00'}
                            </span>
                          </div>
                          <div className="text-gray-500 dark:text-gray-400 text-xs mt-1">
                            {account.subtype || account.type}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      No accounts available
                    </p>
                  )}
                </div>

                <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  Closing in a moment...
                </p>
              </div>
            ) : (
              <>
                <PlaidLink
                  onSuccess={handlePlaidSuccess}
                  onError={(msg) => console.error('[plaid] link error:', msg)}
                />

                <button
                  onClick={() => setShowPlaidModal(false)}
                  className="mt-4 w-full text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Manage Accounts Modal */}
      {showManageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg w-full max-w-md mx-4 max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 shrink-0">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Manage Accounts
              </h3>
              <button
                onClick={() => setShowManageModal(false)}
                className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Content - scrollable */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-4">
                {institutions.map((institution) => (
                  <div
                    key={institution.item_id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                  >
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                      {institution.institution_name}
                    </h4>

                    {institution.accounts && institution.accounts.length > 0 ? (
                      <div className="space-y-2 mb-4">
                        {institution.accounts.map((account) => (
                          <div
                            key={account.account_id}
                            className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded p-2"
                          >
                            <div className="flex justify-between items-center">
                              <span>{account.name}</span>
                              <span className="font-medium">
                                ${account.balances.current?.toFixed(2) || '0.00'}
                              </span>
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                              {account.subtype || account.type}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                        No accounts available
                      </p>
                    )}

                    {/* Disconnect Button */}
                    <button
                      onClick={() => handleDisconnect(institution.item_id)}
                      disabled={disconnecting === institution.item_id}
                      className="w-full px-3 py-2 bg-[#771851]/10 hover:bg-[#771851]/20 dark:bg-[#771851]/20 dark:hover:bg-[#771851]/30 disabled:opacity-50 disabled:cursor-not-allowed text-[#771851] dark:text-[#E6AB6B] rounded text-sm font-medium transition"
                    >
                      {disconnecting === institution.item_id ? 'Disconnecting…' : '🗑️ Disconnect'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end p-6 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shrink-0">
              <button
                onClick={() => setShowManageModal(false)}
                className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-medium transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
