'use client';

import { FormEvent, useState } from 'react';
import { GetCoursesDocument, useAddCourseMutation } from '@/generated/graphql';

export const AddCourseForm = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const [addCourse, { loading, error }] = useAddCourseMutation({
    refetchQueries: [{ query: GetCoursesDocument }],
    onCompleted: () => { setTitle(''); setDescription(''); },
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    addCourse({ variables: { title: title.trim(), description: description.trim() } });
  };

  return (
    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Course title"
        disabled={loading}
        style={{ padding: 8 }}
      />
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Course description"
        disabled={loading}
        style={{ padding: 8 }}
      />
      <button type="submit" disabled={loading || !title.trim() || !description.trim()}>
        Add Course
      </button>
      {error && <span style={{ color: 'crimson' }}>{error.message}</span>}
    </form>
  );
};
