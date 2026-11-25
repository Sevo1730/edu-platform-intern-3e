export * from '@/lib/graphql/__generated__/graphql';

import { useMutation, useQuery } from '@apollo/client';
import {
  AddCourseDocument,
  AddCourseMutation,
  AddCourseMutationVariables,
  DeleteCourseDocument,
  DeleteCourseMutation,
  DeleteCourseMutationVariables,
  GetCoursesDocument,
  GetCoursesQuery,
} from '@/lib/graphql/__generated__/graphql';

export function useAddCourseMutation(options?: Parameters<typeof useMutation<AddCourseMutation, AddCourseMutationVariables>>[1]) {
  return useMutation<AddCourseMutation, AddCourseMutationVariables>(AddCourseDocument, options);
}

export function useDeleteCourseMutation(options?: Parameters<typeof useMutation<DeleteCourseMutation, DeleteCourseMutationVariables>>[1]) {
  return useMutation<DeleteCourseMutation, DeleteCourseMutationVariables>(DeleteCourseDocument, options);
}

export function useGetCoursesQuery(options?: Parameters<typeof useQuery<GetCoursesQuery>>[1]) {
  return useQuery<GetCoursesQuery>(GetCoursesDocument, options);
}
