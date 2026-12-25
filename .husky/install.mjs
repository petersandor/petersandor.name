// npm sets NODE_ENV to production for lifecycle scripts when dev dependencies are omitted.
if (process.env.NODE_ENV !== 'production' && process.env.HUSKY !== '0') {
  const { default: install } = await import('husky')
  process.stdout.write(install())
}
