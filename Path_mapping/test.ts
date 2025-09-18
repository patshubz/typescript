import { add, subtract, logMessage, integrateThirdParty } from './solution';

describe('Calculator Functions', () => {
  test('should add two positive numbers', () => {
    expect(add(2, 3)).toBe(5);
  });

  test('should add negative numbers', () => {
    expect(add(-2, -3)).toBe(-5);
  });

  test('should add zero', () => {
    expect(add(5, 0)).toBe(5);
    expect(add(0, 5)).toBe(5);
  });

  test('should add decimal numbers', () => {
    expect(add(1.5, 2.5)).toBe(4);
  });

  test('should subtract two numbers', () => {
    expect(subtract(5, 3)).toBe(2);
  });

  test('should subtract negative numbers', () => {
    expect(subtract(-2, -3)).toBe(1);
  });

  test('should subtract with zero', () => {
    expect(subtract(5, 0)).toBe(5);
    expect(subtract(0, 5)).toBe(-5);
  });

  test('should throw error for non-numeric inputs in add', () => {
    expect(() => add('1' as any, 2)).toThrow('Both arguments must be numbers');
    expect(() => add(1, '2' as any)).toThrow('Both arguments must be numbers');
    expect(() => add(null as any, 2)).toThrow('Both arguments must be numbers');
  });

  test('should throw error for non-numeric inputs in subtract', () => {
    expect(() => subtract('1' as any, 2)).toThrow('Both arguments must be numbers');
    expect(() => subtract(1, null as any)).toThrow('Both arguments must be numbers');
  });

  test('should throw error for NaN inputs in add', () => {
    expect(() => add(NaN, 2)).toThrow('Arguments cannot be NaN');
    expect(() => add(1, NaN)).toThrow('Arguments cannot be NaN');
  });

  test('should throw error for NaN inputs in subtract', () => {
    expect(() => subtract(NaN, 2)).toThrow('Arguments cannot be NaN');
    expect(() => subtract(1, NaN)).toThrow('Arguments cannot be NaN');
  });
});

describe('Logger Function', () => {
  let consoleSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleSpy = jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  test('should log a valid message', () => {
    logMessage('Test message');
    expect(consoleSpy).toHaveBeenCalledWith('[LOG]: Test message');
  });

  test('should log messages with special characters', () => {
    logMessage('Test @#$% message!');
    expect(consoleSpy).toHaveBeenCalledWith('[LOG]: Test @#$% message!');
  });

  test('should throw error for non-string message', () => {
    expect(() => logMessage(123 as any)).toThrow('Message must be a non-empty string');
    expect(() => logMessage(null as any)).toThrow('Message must be a non-empty string');
    expect(() => logMessage(undefined as any)).toThrow('Message must be a non-empty string');
  });

  test('should throw error for empty message', () => {
    expect(() => logMessage('')).toThrow('Message must be a non-empty string');
    expect(() => logMessage('   ')).toThrow('Message must be a non-empty string');
  });
});

describe('ThirdParty Integration Function', () => {
  let consoleSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleSpy = jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  test('should integrate valid numeric array', () => {
    const result = integrateThirdParty([1, 2, 3, 4]);
    expect(result).toBe(10);
    expect(consoleSpy).toHaveBeenCalledWith('[LOG]: Integrated result: 10');
  });

  test('should handle single element array', () => {
    const result = integrateThirdParty([5]);
    expect(result).toBe(5);
    expect(consoleSpy).toHaveBeenCalledWith('[LOG]: Integrated result: 5');
  });

  test('should handle negative numbers', () => {
    const result = integrateThirdParty([-1, -2, 3]);
    expect(result).toBe(0);
    expect(consoleSpy).toHaveBeenCalledWith('[LOG]: Integrated result: 0');
  });

  test('should handle decimal numbers', () => {
    const result = integrateThirdParty([1.5, 2.5]);
    expect(result).toBe(4);
  });

  test('should throw error for non-array input', () => {
    expect(() => integrateThirdParty('not array' as any)).toThrow('Input must be an array of numbers');
    expect(() => integrateThirdParty(null as any)).toThrow('Input must be an array of numbers');
  });

  test('should throw error for empty array', () => {
    expect(() => integrateThirdParty([])).toThrow('Input must be an array of numbers');
  });

  test('should throw error for non-numeric array elements', () => {
    expect(() => integrateThirdParty([1, '2', 3] as any)).toThrow('All elements in the array must be numbers');
    expect(() => integrateThirdParty([1, null, 3] as any)).toThrow('All elements in the array must be numbers');
  });
});
// The expect function is provided by Jest in the test environment.
// You do not need to implement it manually.
// Remove this stub to avoid conflicts with Jest's expect.

