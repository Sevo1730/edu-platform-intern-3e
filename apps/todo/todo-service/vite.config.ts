import { resolve } from 'path';
import { defaultServerConditions, defineConfig } from 'vite';
import vinext from 'vinext';
import { cloudflare } from '@cloudflare/vite-plugin';

export default defineConfig({
  server: {
    port: 3000,
  },
  environments: {
    rsc: {
      resolve: {
        conditions: ['react-server', ...defaultServerConditions],
        noExternal: true,
      },
    },
  },
  plugins: [
    vinext(),
    cloudflare({
      viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
    }),
  ],
  resolve: {
    alias: [
      { find: '@/', replacement: resolve(__dirname, 'src/') },
      { find: '@db/', replacement: resolve(__dirname, 'src/db/') },
      {
        find: '@generated',
        replacement: resolve(__dirname, 'src/graphql/generated-types.ts'),
      },
      {
        find: '@resolvers/',
        replacement: resolve(__dirname, 'src/graphql/resolvers/'),
      },
      {
        find: '@schema/',
        replacement: resolve(__dirname, 'src/graphql/schema/'),
      },
      { find: '@utils/', replacement: resolve(__dirname, 'src/utils/') },
    ],
  },
  ssr: {
    optimizeDeps: {
      noDiscovery: true,
    },
  },
  build: {
    rollupOptions: {
      external: ['cloudflare:sockets'],
    },
  },
});
