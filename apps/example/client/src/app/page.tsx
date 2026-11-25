'use client';

import { useGetBooksQuery } from '@/generated';

export default function Page() {
  const { data, loading, error } = useGetBooksQuery();

  if (loading) {
    return <p>Loading...</p>;
  }

  if (error) {
    return <p>Error: {error.message}</p>;
  }

  if (!data) {
    return <p>No data</p>;
  }

  return (
    <div>
      <h1>Books</h1>
      <ul>
        {data.getBooks.map((book) => (
          <li key={book.id}>{book.title}</li>
        ))}
      </ul>
    </div>
  );
}
