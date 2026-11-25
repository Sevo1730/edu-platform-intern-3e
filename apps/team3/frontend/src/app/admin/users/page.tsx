'use client';

import { useEffect, useMemo, useState } from 'react';
import { Pencil, Search, Trash } from 'lucide-react';
import { cn } from '@/lib/utils';
import EditEmployee from './_components/EditEmployee';
import DeleteEmployee from './_components/DeleteEmployee';

type User = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  is_active: boolean;
  bookingsCount: number;
  lastActive?: string;
  joined: string;
};

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <p className="text-sm text-white/50">{label}</p>
      <p className="mt-1 text-3xl font-bold text-white">{value}</p>
    </div>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [editingEmployee, setEditingEmployee] = useState<User | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<User | null>(null);

  async function fetchUsers() {
    try {
      setLoading(true);
      const res = await fetch('/api/employees');
      const data = await res.json();

      setUsers(data.users ?? []);
      console.log('users:', users);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  const stats = useMemo(() => {
    return {
      total: users.length,
      employees: users.filter((u) => u.role === 'user').length,
      admins: users.filter((u) => u.role === 'admin').length,
      bookings: users.reduce((sum, u) => sum + u.bookingsCount, 0),
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      return (
        u.name.toLowerCase().includes(search.toLowerCase()) &&
        (roleFilter === 'all' || u.role === roleFilter) &&
        (statusFilter === 'all' ||
          (statusFilter === 'active' && u.is_active) ||
          (statusFilter === 'inactive' && !u.is_active))
      );
    });
  }, [users, search, roleFilter, statusFilter]);

  return (
    <div className="space-y-7 text-white">
      <div className="flex justify-between items-center">
        <p className="text-white/50">
          Manage users, roles, and access permissions
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Employees" value={stats.total} />
        <StatCard label="Employees" value={stats.employees} />
        <StatCard label="Administrators" value={stats.admins} />
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-3 h-4 w-4 text-white/40" />
          <input
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 rounded-xl bg-white/5 pl-11 text-white"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-11 rounded-xl bg-white/5 px-4"
        >
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-xl bg-white/5 px-4"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="rounded-2xl border border-white/10 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/5 text-white/70">
            <tr>
              <th className="p-4 text-left">Name</th>
              <th className="p-4 text-left">Email</th>
              <th className="p-4 text-left">Role</th>
              <th className="p-4 text-left">Joined</th>
              <th className="p-4 text-left">Actions</th>
            </tr>
          </thead>

          <tbody>
            {!loading &&
              filteredUsers.map((u) => (
                <tr key={u.id} className="border-t border-white/10">
                  <td className="p-4">{u.name}</td>
                  <td className="p-4">{u.email}</td>

                  <td className="p-4">
                    <span
                      className={cn(
                        'px-3 py-1 rounded-full text-xs font-semibold',
                        u.role === 'admin'
                          ? 'bg-purple-500/20 text-purple-400'
                          : 'bg-gray-500/20 text-gray-300',
                      )}
                    >
                      {u.role}
                    </span>
                  </td>

                  <td className="p-4">
                    {new Date(u.joined).toLocaleDateString()}
                  </td>
                  <td className="p-4 gap-3 flex">
                    <button onClick={() => setEditingEmployee(u)}>
                      <Pencil className="h-4 w-4" />
                    </button>
                    {editingEmployee && (
                      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
                        <div className="w-full max-w-lg rounded-2xl bg-[#1f2937] p-6">
                          <EditEmployee
                            user={editingEmployee}
                            onSuccess={() => {
                              setEditingEmployee(null);
                              fetchUsers();
                            }}
                            onCancel={() => setEditingEmployee(null)}
                          />
                        </div>
                      </div>
                    )}
                    <button onClick={() => setDeletingEmployee(u)}>
                      <Trash className="h-4 w-4 text-red-500" />
                    </button>
                    {deletingEmployee && (
                      <DeleteEmployee
                        user={deletingEmployee}
                        onClose={() => setDeletingEmployee(null)}
                        onDeleted={fetchUsers}
                      />
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
