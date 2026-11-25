import { AddCourseForm } from './_features/add-course-form';
import { CourseList } from './_features/course-list';

export default function CoursesPage() {
  return (
    <main style={{ maxWidth: 600, margin: '40px auto', padding: 16 }}>
      <h1 style={{ marginBottom: 24 }}>Courses</h1>
      <AddCourseForm />
      <CourseList />
    </main>
  );
}
