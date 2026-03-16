'use client';

import { useState, useCallback } from 'react';
import { usePlaidLink } from 'react-plaid-link';

/**
 * PlaidLink — handles the full Plaid connection flow.
 *
 * Props:
 *   onSuccess(itemId) — called after token exchange completes successfully
 *   onError(message)  — called if any step fails
 */
export default function PlaidLink({ onSuccess, onError }) {
  const [linkToken, setLinkToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // 'connecting' | 'exchanging' | 'done' | 'error'

  // Step 1: fetch a link_token from our backend, then open Plaid Link
  const handleClick = useCallback(async () => {
    setLoading(true);
    setStatus('connecting');
    try {
      const res = await fetch('/api/plaid/create-link-token', { method: 'POST' });
      if (!res.ok) throw new Error('Failed to create link token');
      const data = await res.json();
      setLinkToken(data.link_token);
    } catch (err) {
      setStatus('error');
      onError?.(err.message);
      setLoading(false);
    }
  }, [onError]);

  // Step 2: Plaid Link calls onSuccess with public_token + metadata
  const handlePlaidSuccess = useCallback(
    async (publicToken, metadata) => {
      setStatus('exchanging');
      try {
        const res = await fetch('/api/plaid/exchange-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            public_token: publicToken,
            institution_id: metadata?.institution?.institution_id ?? null,
            institution_name: metadata?.institution?.name ?? null,
          }),
        });
        if (!res.ok) throw new Error('Failed to exchange token');
        const data = await res.json();
        setStatus('done');
        onSuccess?.(data.item_id);
      } catch (err) {
        setStatus('error');
        onError?.(err.message);
      } finally {
        setLoading(false);
        setLinkToken(null); // reset so the button can be used again
      }
    },
    [onSuccess, onError]
  );

  const handlePlaidExit = useCallback(() => {
    setLoading(false);
    setLinkToken(null);
    setStatus(null);
  }, []);

  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess: handlePlaidSuccess,
    onExit: handlePlaidExit,
  });

  // Auto-open Plaid Link once the token is ready
  // useEffect is not needed — `ready` becomes true and open() is stable
  if (linkToken && ready) {
    open();
  }

  const buttonLabel = {
    connecting: 'Connecting…',
    exchanging: 'Saving…',
    done: 'Connected!',
    error: 'Try again',
  }[status] ?? 'Connect Bank Account';

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading || status === 'done'}
      className="text-sm font-medium text-[#2B85B1] dark:text-[#4ca5d9] underline hover:text-[#1e5a7a] dark:hover:text-[#2B85B1] disabled:opacity-50 disabled:cursor-not-allowed transition"
    >
      {buttonLabel}
    </button>
  );
}
