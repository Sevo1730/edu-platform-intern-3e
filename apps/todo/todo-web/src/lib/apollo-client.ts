import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';

export const GRAPHQL_ENDPOINT = 'https://todo-service.elbeg.workers.dev/api/graphql';

export const makeApolloClient = () =>
  new ApolloClient({
    link: new HttpLink({ uri: GRAPHQL_ENDPOINT }),
    cache: new InMemoryCache(),
  });
