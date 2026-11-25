'use client';

type TodoItemProps = {
  id: string;
  title: string;
  completed: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  disabled?: boolean;
};

export const TodoItem = ({ id, title, completed, onToggle, onDelete, disabled }: TodoItemProps) => {
  return (
    <li
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '8px 0',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <input
        type="checkbox"
        checked={completed}
        onChange={() => onToggle(id)}
        disabled={disabled}
      />
      <span style={{ flex: 1, textDecoration: completed ? 'line-through' : 'none' }}>
        {title}
      </span>
      <button type="button" onClick={() => onDelete(id)} disabled={disabled}>
        delete
      </button>
    </li>
  );
};
