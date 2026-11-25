'use client';

import { useState } from 'react';
type User = {
  id: string;
  name: string;
};

type Props = {
  user: User;
  onClose: () => void;
  onDeleted: () => void;
};

export default function DeleteEmployee({ user, onClose, onDeleted }: Props) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    try {
      setDeleting(true);
      setError(null);

      const res = await fetch(`/api/employees/${user.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.error || 'Failed to delete employee');
      }

      onDeleted();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="w-full max-w-md rounded-2xl bg-[#1f2937] p-6 text-white shadow-xl space-y-5">
        <h2 className="text-xl font-bold">Remove Employee</h2>

        <p className="text-sm text-white/70">
          Are you sure you want to remove{' '}
          <span className="font-semibold text-white">{user.name}</span> from
          this company?
        </p>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <div className="flex justify-end gap-3 pt-3">
          <button
            onClick={onClose}
            disabled={deleting}
            className="rounded-lg bg-gray-600 px-4 py-2 hover:bg-gray-500 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-lg bg-red-600 px-4 py-2 hover:bg-red-500 disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
