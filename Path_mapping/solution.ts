// TypeScript Path Mapping Library Implementation

export function add(a: number, b: number): number {
  if (typeof a !== 'number' || typeof b !== 'number') {
    throw new Error('Both arguments must be numbers');
  }
  if (isNaN(a) || isNaN(b)) {
    throw new Error('Arguments cannot be NaN');
  }
  return a + b;
}

export function subtract(a: number, b: number): number {
  if (typeof a !== 'number' || typeof b !== 'number') {
    throw new Error('Both arguments must be numbers');
  }
  if (isNaN(a) || isNaN(b)) {
    throw new Error('Arguments cannot be NaN');
  }
  return a - b;
}

export function logMessage(message: string): void {
  if (typeof message !== 'string' || message.trim() === '') {
    throw new Error('Message must be a non-empty string');
  }
  console.log(`[LOG]: ${message}`);
}

export function integrateThirdParty(data: number[]): number {
  if (!Array.isArray(data) || data.length < 1) {
    throw new Error('Input must be an array of numbers');
  }
  
  const result = data.reduce((acc, curr) => {
    if (typeof curr !== 'number') {
      throw new Error('All elements in the array must be numbers');
    }
    return add(acc, curr);
  }, 0);
  
  logMessage(`Integrated result: ${result}`);
  return result;
}
