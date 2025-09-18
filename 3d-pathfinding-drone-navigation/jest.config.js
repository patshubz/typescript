module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  collectCoverage: true,
  coverageThreshold: {
    global: {
      lines: 85,
      branches: 80,
      functions: 90,
      statements: 85
    }
  }
};
