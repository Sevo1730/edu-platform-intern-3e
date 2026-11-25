'use client';

import {
  GetTodosDocument,
  useDeleteTodoMutation,
  useGetTodosQuery,
  useToggleTodoMutation,
} from '@generated/graphql';
import { TodoItem } from '../_components/todo-item';

export const TodoList = () => {
  const { data, loading, error } = useGetTodosQuery();

  const [toggleTodo, { loading: toggling }] = useToggleTodoMutation({
    // Refetch the list so `completed` + any dependent UI stays in sync.
    refetchQueries: [{ query: GetTodosDocument }],
  });

  const [deleteTodo, { loading: deleting }] = useDeleteTodoMutation({
    // After delete, evict the todo from the list via refetch.
    refetchQueries: [{ query: GetTodosDocument }],
  });

  if (loading) return <p>loading todos…</p>;
  if (error) return <p style={{ color: 'crimson' }}>error: {error.message}</p>;

  const todos = data?.todos ?? [];
  if (todos.length === 0) return <p>no todos yet.</p>;

  const busy = toggling || deleting;

  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {todos.map((t) => (
        <TodoItem
          key={t.id}
          id={t.id}
          title={t.title}
          completed={t.completed}
          disabled={busy}
          onToggle={(id) => toggleTodo({ variables: { id } })}
          onDelete={(id) => deleteTodo({ variables: { id } })}
        />
      ))}
    </ul>
  );
};
