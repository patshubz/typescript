module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  collectCoverage: true,
  coverageThreshold: {
    global: {
      lines: 80,
      branches: 65,
      functions: 85,
      statements: 80
    }
  }
};
