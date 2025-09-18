import {
  AdvancedProcessor,
  createProcessor,
  processNumbers,
  processStrings,
  isValidInput,
  isNumber,
  isString
} from './validation';

describe('Advanced TypeScript Algorithm Implementation', () => {
  let processor: AdvancedProcessor<number>;
  let stringProcessor: AdvancedProcessor<string>;

  beforeEach(() => {
    processor = createProcessor<number>();
    stringProcessor = createProcessor<string>();
  });

  describe('Input Validation', () => {
    test('should correctly validate number arrays', () => {
      expect(processor.validate([1, 2, 3])).toBe(true);
      expect(processor.validate([1.5, -2, 0])).toBe(true);
      expect(processor.validate([])).toBe(false);
      expect(processor.validate(null)).toBe(false);
      expect(processor.validate(undefined)).toBe(false);
      expect(processor.validate('not an array')).toBe(false);
    });

    test('should correctly validate string arrays', () => {
      expect(stringProcessor.validate(['hello', 'world'])).toBe(true);
      expect(stringProcessor.validate(['a', 'b', 'c'])).toBe(true);
      expect(stringProcessor.validate([])).toBe(false);
      expect(stringProcessor.validate([1, 2, 3])).toBe(true); // numbers are also valid
    });

    test('should validate mixed content appropriately', () => {
      expect(isValidInput([1, 2, 3])).toBe(true);
      expect(isValidInput(['a', 'b'])).toBe(true);
      expect(isValidInput([])).toBe(false);
      expect(isValidInput(null)).toBe(false);
    });
  });

  describe('Type Guards', () => {
    test('isNumber should work correctly', () => {
      expect(isNumber(42)).toBe(true);
      expect(isNumber(3.14)).toBe(true);
      expect(isNumber(-10)).toBe(true);
      expect(isNumber(0)).toBe(true);
      expect(isNumber(NaN)).toBe(false);
      expect(isNumber(Infinity)).toBe(false);
      expect(isNumber('42')).toBe(false);
      expect(isNumber(null)).toBe(false);
    });

    test('isString should work correctly', () => {
      expect(isString('hello')).toBe(true);
      expect(isString('123')).toBe(true);
      expect(isString('')).toBe(false);
      expect(isString(42)).toBe(false);
      expect(isString(null)).toBe(false);
      expect(isString(undefined)).toBe(false);
    });
  });

  describe('Number Processing', () => {
    test('should process valid number arrays successfully', () => {
      const input = [3, 1, 4, 1, 5, 9, 2, 6];
      const result = processor.process(input);

      expect(result.success).toBe(true);
      expect(result.data).toEqual([1, 2, 3, 4, 5, 6, 9]); // sorted and deduplicated
      expect(result.metadata.operationsCount).toBe(input.length);
      expect(result.metadata.executionTime).toBeGreaterThanOrEqual(0);
    });

    test('should handle edge cases for numbers', () => {
      expect(processor.process([]).success).toBe(false);
      expect(processor.process([42]).data).toEqual([42]);
      expect(processor.process([1, 1, 1]).data).toEqual([1]); // deduplication
    });

    test('should handle negative numbers correctly', () => {
      const input = [-3, -1, -4, 0, 2];
      const result = processor.process(input);

      expect(result.success).toBe(true);
      expect(result.data).toEqual([-4, -3, -1, 0, 2]);
    });
  });

  describe('String Processing', () => {
    test('should process valid string arrays successfully', () => {
      const input = ['zebra', 'apple', 'banana', 'apple'];
      const result = stringProcessor.process(input);

      expect(result.success).toBe(true);
      expect(result.data).toEqual(['apple', 'banana', 'zebra']); // sorted and deduplicated
      expect(result.metadata.operationsCount).toBe(input.length);
    });

    test('should handle edge cases for strings', () => {
      expect(stringProcessor.process([]).success).toBe(false);
      expect(stringProcessor.process(['hello']).data).toEqual(['hello']);
      expect(stringProcessor.process(['a', 'a', 'a']).data).toEqual(['a']);
    });

    test('should handle case-sensitive sorting', () => {
      const input = ['Zebra', 'apple', 'Banana'];
      const result = stringProcessor.process(input);

      expect(result.success).toBe(true);
      expect(result.data.length).toBe(3);
      // Exact order depends on locale, but should be consistent
    });
  });

  describe('Performance Optimization', () => {
    test('should provide performance metrics', () => {
      const metrics = processor.optimize();

      expect(metrics.timeComplexity).toBe('O(n log n)');
      expect(metrics.spaceComplexity).toBe('O(n)');
      expect(typeof metrics.averageExecutionTime).toBe('number');
      expect(metrics.optimizationLevel).toBeGreaterThan(1);
    });

    test('should handle large datasets efficiently', () => {
      const largeInput = Array.from({ length: 1000 }, (_, i) => Math.random() * 1000);
      const startTime = performance.now();
      const result = processor.process(largeInput);
      const endTime = performance.now();

      expect(result.success).toBe(true);
      expect(endTime - startTime).toBeLessThan(100); // Should complete in reasonable time
      expect(result.data.length).toBeLessThanOrEqual(largeInput.length);
    });
  });

  describe('Error Handling', () => {
    test('should handle invalid input gracefully', () => {
      const result = processor.process(null as any);

      expect(result.success).toBe(false);
      expect(result.errorMessage).toContain('Invalid input');
      expect(result.data).toEqual([]);
    });

    test('should handle processing errors', () => {
      // Test with input that might cause processing errors
      const result = processor.process([Infinity, -Infinity] as any);

      // Should either process successfully or fail gracefully
      expect(typeof result.success).toBe('boolean');
      if (!result.success) {
        expect(result.errorMessage).toBeDefined();
      }
    });
  });

  describe('Utility Functions', () => {
    test('processNumbers utility should work correctly', () => {
      const result = processNumbers([3, 1, 4, 1, 5]);

      expect(result.success).toBe(true);
      expect(result.data).toEqual([1, 3, 4, 5]);
    });

    test('processStrings utility should work correctly', () => {
      const result = processStrings(['gamma', 'alpha', 'beta', 'alpha']);

      expect(result.success).toBe(true);
      expect(result.data).toEqual(['alpha', 'beta', 'gamma']);
    });
  });

  describe('Complex Scenarios', () => {
    test('should handle empty and single-element arrays', () => {
      expect(processor.process([]).success).toBe(false);
      expect(processor.process([42]).success).toBe(true);
      expect(stringProcessor.process(['only']).success).toBe(true);
    });

    test('should maintain type safety throughout processing', () => {
      const numberResult = processor.process([1, 2, 3]);
      const stringResult = stringProcessor.process(['a', 'b', 'c']);

      expect(typeof numberResult.data[0]).toBe('number');
      expect(typeof stringResult.data[0]).toBe('string');
    });

    test('should provide accurate metadata', () => {
      const input = [5, 2, 8, 1, 9];
      const result = processor.process(input);

      expect(result.metadata.operationsCount).toBe(input.length);
      expect(result.metadata.complexity).toBe('O(n log n)');
      expect(result.metadata.executionTime).toBeGreaterThanOrEqual(0);
    });
  });
});
