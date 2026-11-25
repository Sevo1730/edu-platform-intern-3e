'use client';

import { FormEvent, useEffect, useState } from 'react';
import {
  GetTodosDocument,
  useAddTodoMutation,
  useGetUsersQuery,
} from '@generated/graphql';

export const AddTodoForm = () => {
  const { data: usersData, loading: usersLoading } = useGetUsersQuery();
  const [title, setTitle] = useState('');
  const [userId, setUserId] = useState('');

  useEffect(() => {
    if (!userId && usersData?.users?.[0]) setUserId(usersData.users[0].id);
  }, [userId, usersData]);

  const [addTodo, { loading: submitting, error }] = useAddTodoMutation({
    refetchQueries: [{ query: GetTodosDocument }],
    onCompleted: () => setTitle(''),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !userId) return;
    addTodo({ variables: { title: title.trim(), userId } });
  };

  const users = usersData?.users ?? [];

  return (
    <form onSubmit={onSubmit} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="new todo title"
        disabled={submitting}
        style={{ flex: 1, padding: 8 }}
      />
      <select
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        disabled={usersLoading || submitting || users.length === 0}
        style={{ padding: 8 }}
      >
        {users.length === 0 && <option value="">no users — create one first</option>}
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name}
          </option>
        ))}
      </select>
      <button type="submit" disabled={submitting || !title.trim() || !userId}>
        add
      </button>
      {error && <span style={{ color: 'crimson' }}>{error.message}</span>}
    </form>
  );
};
