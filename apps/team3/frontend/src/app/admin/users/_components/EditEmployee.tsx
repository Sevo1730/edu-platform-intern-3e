'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

type User = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  is_active: boolean;
};

type Props = {
  user: User;
  onSuccess?: () => void;
  onCancel?: () => void;
};

const inputCls =
  'w-full rounded-2xl bg-[#1e293b] px-4 py-3 text-white outline-none';

export default function EditEmployee({ user, onSuccess, onCancel }: Props) {
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`/api/employees/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
        }),
      });

      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error ?? 'Failed to update user');
      }

      onSuccess?.();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="w-full max-w-md rounded-3xl bg-[#0f1c2e] p-8 text-white space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Edit User</h2>
          <button onClick={onCancel} className="text-white/40 hover:text-white">
            <X />
          </button>
        </div>

        <div>
          <p className="text-sm text-white/60 mb-1">Full name</p>
          <input
            className={inputCls}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div>
          <p className="text-sm text-white/60 mb-1">Email</p>
          <input className={inputCls} value={form.email} disabled />
        </div>

        {error && <p className="text-red-400">{error}</p>}

        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-lg bg-gray-600 px-4 py-2"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            disabled={loading}
            className="rounded-lg bg-white px-4 py-2 text-black"
          >
            {loading ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
