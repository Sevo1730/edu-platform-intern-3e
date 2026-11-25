import { AddTodoForm } from './_features/add-todo-form';
import { TodoList } from './_features/todo-list';

export default function TodoPage() {
  return (
    <main style={{ maxWidth: 600, margin: '40px auto', padding: 16 }}>
      <h1 style={{ marginBottom: 24 }}>Todos</h1>
      <AddTodoForm />
      <TodoList />
    </main>
  );
}
