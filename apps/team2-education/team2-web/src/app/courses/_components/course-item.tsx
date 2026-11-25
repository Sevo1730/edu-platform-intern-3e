'use client';

type CourseItemProps = {
  id: string;
  title: string;
  description: string;
  published: boolean;
  onDelete: (id: string) => void;
  disabled?: boolean;
};

export const CourseItem = ({ id, title, description, published, onDelete, disabled }: CourseItemProps) => {
  return (
    <li style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', opacity: disabled ? 0.5 : 1 }}>
      <div style={{ flex: 1 }}>
        <p style={{ margin: 0, fontWeight: 'bold' }}>{title}</p>
        <p style={{ margin: 0, fontSize: 14, color: '#666' }}>{description}</p>
        <p style={{ margin: 0, fontSize: 12, color: published ? 'green' : 'gray' }}>
          {published ? 'Published' : 'Draft'}
        </p>
      </div>
      <button type="button" onClick={() => onDelete(id)} disabled={disabled}>
        delete
      </button>
    </li>
  );
};
