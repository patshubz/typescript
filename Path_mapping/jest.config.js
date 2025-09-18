module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@core/(.*)$': '<rootDir>/src/core/$1',
    '^@utils/(.*)$': '<rootDir>/src/utils/$1',
    '^@libs/(.*)$': '<rootDir>/src/libs/$1',
  },
  testMatch: ['**/test.ts'],
  collectCoverage: true,
  coverageThreshold: {
    global: {
      lines: 100,
      branches: 100,
      functions: 100,
      statements: 100
    }
  },
  collectCoverageFrom: ['solution.ts'],
  setupFilesAfterEnv: []
};
