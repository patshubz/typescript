module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/test.ts'],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/.Trash/',
    '/coverage/',
    '/.aws/',
    '/.docker/',
    '/.config/'
  ],
  collectCoverage: true,
  coverageThreshold: {
    global: {
      lines: 85,
      branches: 85,
      functions: 85,
      statements: 85
    }
  },
  collectCoverageFrom: [
    'solution.ts'
  ],
  verbose: true
};
