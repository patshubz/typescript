#!/bin/bash

echo "Starting TypeScript execution..."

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

# Type check
echo "Running TypeScript compilation check..."
npx tsc --noEmit
if [ $? -ne 0 ]; then
    echo "TypeScript compilation failed"
    echo 1
    exit 1
fi

echo "Running tests with coverage..."
npm test

return_code=$?
echo "Test execution completed with code: $return_code"
echo $return_code
exit $return_code
