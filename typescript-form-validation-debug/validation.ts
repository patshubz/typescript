// Advanced TypeScript Algorithm Implementation
export interface ProcessingMetadata {
  executionTime: number;
  memoryUsage: number;
  operationsCount: number;
  complexity: string;
}

export interface PerformanceMetrics {
  timeComplexity: string;
  spaceComplexity: string;
  averageExecutionTime: number;
  optimizationLevel: number;
}

export interface Result<T> {
  data: T[];
  metadata: ProcessingMetadata;
  success: boolean;
  errorMessage?: string;
}

// Type guards and validation utilities
export function isValidInput<T>(input: unknown): input is T[] {
  return Array.isArray(input) && input.length > 0;
}

export function isNumber(value: unknown): value is number {
  return typeof value === 'number' && !isNaN(value) && isFinite(value);
}

export function isString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

// Advanced Algorithm Implementation Class
export class AdvancedProcessor<T extends number | string> {
  private performanceMetrics: PerformanceMetrics = {
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    averageExecutionTime: 0,
    optimizationLevel: 1
  };

  // Main processing method with comprehensive type safety
  process(input: T[]): Result<T> {
    const startTime = performance.now();
    const startMemory = this.getMemoryUsage();

    try {
      // Validate input
      if (!this.validate(input)) {
        return {
          data: [],
          metadata: this.createMetadata(0, 0, 0),
          success: false,
          errorMessage: 'Invalid input: must be non-empty array of numbers or strings'
        };
      }

      // Process data based on type
      const processedData = this.processData(input);
      const optimizedData = this.optimizeData(processedData);

      const endTime = performance.now();
      const endMemory = this.getMemoryUsage();

      return {
        data: optimizedData,
        metadata: this.createMetadata(
          endTime - startTime,
          endMemory - startMemory,
          input.length
        ),
        success: true
      };

    } catch (error) {
      return {
        data: [],
        metadata: this.createMetadata(0, 0, 0),
        success: false,
        errorMessage: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  // Input validation with type narrowing
  validate(input: unknown): input is T[] {
    if (!isValidInput(input)) return false;

    return input.every(item => 
      isNumber(item) || isString(item)
    );
  }

  // Performance optimization method
  optimize(): PerformanceMetrics {
    this.performanceMetrics.optimizationLevel += 1;
    this.performanceMetrics.averageExecutionTime *= 0.9; // Simulate optimization
    return { ...this.performanceMetrics };
  }

  // Advanced data processing with type-specific logic
  private processData(input: T[]): T[] {
    if (input.length === 0) return input;

    // Type-specific processing
    if (typeof input[0] === 'number') {
      return this.processNumbers(input as number[]) as T[];
    } else if (typeof input[0] === 'string') {
      return this.processStrings(input as string[]) as T[];
    }

    return input;
  }

  // Optimized number processing (O(n log n))
  private processNumbers(numbers: number[]): number[] {
    // Advanced sorting with merge sort algorithm
    return this.mergeSort([...numbers]);
  }

  // Optimized string processing (O(n log n))
  private processStrings(strings: string[]): string[] {
    // Advanced string sorting with natural ordering
    return [...strings].sort((a, b) => a.localeCompare(b));
  }

  // Merge sort implementation for optimal O(n log n) performance
  private mergeSort(arr: number[]): number[] {
    if (arr.length <= 1) return arr;

    const mid = Math.floor(arr.length / 2);
    const left = this.mergeSort(arr.slice(0, mid));
    const right = this.mergeSort(arr.slice(mid));

    return this.merge(left, right);
  }

  private merge(left: number[], right: number[]): number[] {
    const result: number[] = [];
    let leftIndex = 0;
    let rightIndex = 0;

    while (leftIndex < left.length && rightIndex < right.length) {
      if (left[leftIndex] <= right[rightIndex]) {
        result.push(left[leftIndex]);
        leftIndex++;
      } else {
        result.push(right[rightIndex]);
        rightIndex++;
      }
    }

    return result.concat(left.slice(leftIndex), right.slice(rightIndex));
  }

  // Data optimization with advanced algorithms
  private optimizeData(data: T[]): T[] {
    // Remove duplicates while preserving order (O(n))
    const seen = new Set<T>();
    return data.filter(item => {
      if (seen.has(item)) return false;
      seen.add(item);
      return true;
    });
  }

  // Memory usage estimation (simplified)
  private getMemoryUsage(): number {
    return process.memoryUsage ? process.memoryUsage().heapUsed : 0;
  }

  // Metadata creation helper
  private createMetadata(
    executionTime: number,
    memoryUsage: number,
    operationsCount: number
  ): ProcessingMetadata {
    return {
      executionTime,
      memoryUsage,
      operationsCount,
      complexity: this.performanceMetrics.timeComplexity
    };
  }
}

// Factory function for creating processor instances
export function createProcessor<T extends number | string>(): AdvancedProcessor<T> {
  return new AdvancedProcessor<T>();
}

// Utility functions for external use
export function processNumbers(numbers: number[]): Result<number> {
  const processor = createProcessor<number>();
  return processor.process(numbers);
}

export function processStrings(strings: string[]): Result<string> {
  const processor = createProcessor<string>();
  return processor.process(strings);
}

// Advanced type utilities
export type ExtractArrayType<T> = T extends (infer U)[] ? U : never;
export type ProcessorType<T> = T extends number ? 'numeric' : T extends string ? 'textual' : 'unknown';

// Main entry point
export default AdvancedProcessor;
