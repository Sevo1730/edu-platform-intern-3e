/* eslint-disable @typescript-eslint/no-explicit-any */
declare module 'cloudflare:workers' {
  const env: Record<string, any>;
  export { env };
}

declare module '*.svg' {
  const content: any;
  export const ReactComponent: any;
  export default content;
}
