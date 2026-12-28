// config/development.ts — Deep-merged over config/default.ts when
// NODE_ENV is unset or set to "development".

export default {
  hello: {
    greeting: 'Hello from development',
  },
}
