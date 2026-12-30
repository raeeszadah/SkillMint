'use client';

import { useState } from 'react';
import { Settings, ShieldAlert, Trash2 } from 'lucide-react';

export default function SettingsPage() {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const res = await fetch('/api/v1/account/delete', { method: 'DELETE' });
      if (res.ok) {
        window.location.href = '/';
      }
    } catch (err) {
      console.error('Account deletion error:', err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-semibold text-navy flex items-center gap-2">
          <Settings className="w-6 h-6 text-navy" /> Account Settings
        </h1>
        <p className="text-xs text-navy-muted mt-1">
          Manage your account preferences, data retention, and permanent profile deletion.
        </p>
      </div>

      {/* Account Deletion Section (FR-ACCT-002) */}
      <div className="bg-white p-6 rounded-card border border-red-200 shadow-subtle space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-btn bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-navy">Irreversible Account & Data Cascade Deletion</h3>
            <p className="text-xs text-navy-muted mt-1 leading-relaxed">
              Permanently delete your SkillMint account, resume files from temp storage, and all corroborated Unified Career Profile claims. This action cannot be undone.
            </p>
          </div>
        </div>

        {confirming ? (
          <div className="p-4 bg-red-50 border border-red-200 rounded-btn space-y-3">
            <p className="text-xs font-semibold text-red-800">
              Are you absolute certain? All 13 relational tables scoped to your user account will be CASCADE deleted.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold rounded-btn transition-colors shadow-subtle flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" /> {deleting ? 'Deleting Account...' : 'Yes, Delete My Account'}
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="px-4 py-2 bg-white border border-surface-border text-navy hover:bg-surface-bg text-xs font-medium rounded-btn transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 text-xs font-semibold rounded-btn transition-colors flex items-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" /> Initiate Permanent Deletion
          </button>
        )}
      </div>
    </div>
  );
}
