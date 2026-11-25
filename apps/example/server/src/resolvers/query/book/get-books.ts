import { QueryResolvers } from '@/generated';

export const getBooks: QueryResolvers['getBooks'] = () => {
  return [
    {
      id: '1',
      title: 'The Great Gatsby',
      authorId: '1',
      author: {
        id: '1',
        firstName: 'F. Scott',
        lastName: 'Fitzgerald',
      },
    },
    {
      id: '2',
      title: 'To Kill a Mockingbird',
      authorId: '2',
      author: {
        id: '2',
        firstName: 'Harper',
        lastName: 'Lee',
      },
    },
  ];
};
