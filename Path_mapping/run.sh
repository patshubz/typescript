#!/bin/bash

echo "Starting TypeScript Path Mapping Library execution..."

# Install dependencies first
echo "Installing dependencies..."
npm install --silent

if [ $? -ne 0 ]; then
    echo "Failed to install dependencies"
    exit 1
fi

# Verify Jest is available
echo "Verifying Jest installation..."
if ! npx jest --version >/dev/null 2>&1; then
    echo "Jest not found after installation"
    exit 1
fi

# Run tests with coverage
echo "Running tests with coverage..."
npm test

# Capture return code
return_code=$?

if [ $return_code -eq 0 ]; then
    echo "All tests passed with coverage!"
else
    echo "Tests failed or coverage not met."
fi

echo "Execution completed with return code: $return_code"
exit $return_code
