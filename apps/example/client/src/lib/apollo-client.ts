import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';

export const GRAPHQL_ENDPOINT = 'http://localhost:3002/api/graphql';

export const makeApolloClient = () =>
  new ApolloClient({
    link: new HttpLink({ uri: GRAPHQL_ENDPOINT }),
    cache: new InMemoryCache(),
  });
