'use client';

import { GetCoursesDocument, useDeleteCourseMutation, useGetCoursesQuery } from '@/generated/graphql';
import { CourseItem } from '../_components/course-item';

export const CourseList = () => {
  const { data, loading, error } = useGetCoursesQuery();

  const [deleteCourse, { loading: deleting }] = useDeleteCourseMutation({
    refetchQueries: [{ query: GetCoursesDocument }],
  });

  if (loading) return <p>loading courses…</p>;
  if (error) return <p style={{ color: 'crimson' }}>error: {error.message}</p>;

  const courses = data?.courses ?? [];
  if (courses.length === 0) return <p>no courses yet.</p>;

  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {courses.map((c) => (
        <CourseItem
          key={c.id}
          id={c.id}
          title={c.title}
          description={c.description}
          published={c.published}
          disabled={deleting}
          onDelete={(id) => deleteCourse({ variables: { id } })}
        />
      ))}
    </ul>
  );
};
