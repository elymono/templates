// config/production.ts — Deep-merged over config/default.ts when
// NODE_ENV=production.
//
// server.* is intentionally left to the SERVER_PORT / SERVER_HOST
// environment variables: in production the listening address is
// dictated by the deployment environment, not by a file in the image.

export default {
  hello: {
    greeting: 'Hello from production',
  },
}
