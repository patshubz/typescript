#!/bin/bash

echo "Starting Advanced TypeScript Validation System execution..."

# Install dependencies
if [ -f "package.json" ]; then
    echo "Installing dependencies..."
    npm install --silent
    if [ $? -ne 0 ]; then
        echo "Failed to install dependencies"
        echo 1
        exit 1
    fi
fi

# TypeScript compilation check
echo "Running TypeScript compilation check..."
npx tsc --noEmit
if [ $? -ne 0 ]; then
    echo "TypeScript compilation failed"
    echo 1
    exit 1
fi

# Run tests with coverage
echo "Running tests with 100% coverage..."
npm test

# Capture return code
return_code=$?

if [ $return_code -eq 0 ]; then
    echo "All tests passed with 100% coverage!"
else
    echo "Tests failed or coverage not met."
fi

echo "Execution completed with return code: $return_code"
echo $return_code
exit $return_code
