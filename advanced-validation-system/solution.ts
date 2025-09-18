// Advanced TypeScript Data Validation and Transformation System

export interface ValidationError {
  field: string;
  message: string;
  code: string;
  value?: unknown;
}

export interface ValidationResult<T> {
  valid: boolean;
  data?: T;
  errors: ValidationError[];
  warnings: string[];
}

export interface FieldSchema {
  type: 'string' | 'number' | 'boolean' | 'date' | 'array' | 'object';
  required?: boolean;
  nullable?: boolean;
  default?: unknown;
  transform?: (value: unknown) => unknown;
  validate?: (value: unknown) => string | null;
}

export interface StringSchema extends FieldSchema {
  type: 'string';
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  format?: 'email' | 'url' | 'uuid' | 'phone';
}

export interface NumberSchema extends FieldSchema {
  type: 'number';
  min?: number;
  max?: number;
  integer?: boolean;
  precision?: number;
}

export interface BooleanSchema extends FieldSchema {
  type: 'boolean';
}

export interface DateSchema extends FieldSchema {
  type: 'date';
  minDate?: Date;
  maxDate?: Date;
  format?: string;
}

export interface ArraySchema extends FieldSchema {
  type: 'array';
  items: SchemaDefinition;
  minItems?: number;
  maxItems?: number;
  unique?: boolean;
}

export interface ObjectSchema extends FieldSchema {
  type: 'object';
  properties: Record<string, SchemaDefinition>;
  additionalProperties?: boolean;
}

export type SchemaDefinition = StringSchema | NumberSchema | BooleanSchema | DateSchema | ArraySchema | ObjectSchema;

export class DataValidator {
  private errors: ValidationError[] = [];
  private warnings: string[] = [];

  validate<T>(input: unknown, schema: SchemaDefinition, path: string = ''): ValidationResult<T> {
    this.errors = [];
    this.warnings = [];

    const result = this.validateField(input, schema, path);
    
    return {
      valid: this.errors.length === 0,
      data: this.errors.length === 0 ? result as T : undefined,
      errors: this.errors,
      warnings: this.warnings
    };
  }

  private validateField(value: unknown, schema: SchemaDefinition, path: string): unknown {
    // Handle null/undefined values
    if (value === null || value === undefined) {
      if (schema.required) {
        this.addError(path, `Field is required`, 'REQUIRED', value);
        return undefined;
      }
      if (schema.nullable || !schema.required) {
        return schema.default !== undefined ? schema.default : value;
      }
    }

    // Apply transformations
    if (schema.transform) {
      try {
        value = schema.transform(value);
      } catch (error) {
        this.addError(path, `Transformation failed: ${error}`, 'TRANSFORM_ERROR', value);
        return undefined;
      }
    }

    // Type-specific validation
    switch (schema.type) {
      case 'string':
        return this.validateString(value, schema as StringSchema, path);
      case 'number':
        return this.validateNumber(value, schema as NumberSchema, path);
      case 'boolean':
        return this.validateBoolean(value, schema as BooleanSchema, path);
      case 'date':
        return this.validateDate(value, schema as DateSchema, path);
      case 'array':
        return this.validateArray(value, schema as ArraySchema, path);
      case 'object':
        return this.validateObject(value, schema as ObjectSchema, path);
      default:
        this.addError(path, `Unknown schema type`, 'UNKNOWN_TYPE', value);
        return undefined;
    }
  }

  private validateString(value: unknown, schema: StringSchema, path: string): string | undefined {
    if (typeof value !== 'string') {
      this.addError(path, `Expected string, got ${typeof value}`, 'TYPE_ERROR', value);
      return undefined;
    }

    if (schema.minLength !== undefined && value.length < schema.minLength) {
      this.addError(path, `Minimum length is ${schema.minLength}`, 'MIN_LENGTH', value);
    }

    if (schema.maxLength !== undefined && value.length > schema.maxLength) {
      this.addError(path, `Maximum length is ${schema.maxLength}`, 'MAX_LENGTH', value);
    }

    if (schema.pattern && !schema.pattern.test(value)) {
      this.addError(path, `Does not match required pattern`, 'PATTERN_MISMATCH', value);
    }

    if (schema.format) {
      if (!this.validateFormat(value, schema.format)) {
        this.addError(path, `Invalid ${schema.format} format`, 'FORMAT_ERROR', value);
      }
    }

    if (schema.validate) {
      const customError = schema.validate(value);
      if (customError) {
        this.addError(path, customError, 'CUSTOM_VALIDATION', value);
      }
    }

    return value;
  }

  private validateNumber(value: unknown, schema: NumberSchema, path: string): number | undefined {
    if (typeof value === 'string' && !isNaN(Number(value))) {
      value = Number(value);
    }

    if (typeof value !== 'number' || isNaN(value)) {
      this.addError(path, `Expected number, got ${typeof value}`, 'TYPE_ERROR', value);
      return undefined;
    }

    if (schema.min !== undefined && value < schema.min) {
      this.addError(path, `Minimum value is ${schema.min}`, 'MIN_VALUE', value);
    }

    if (schema.max !== undefined && value > schema.max) {
      this.addError(path, `Maximum value is ${schema.max}`, 'MAX_VALUE', value);
    }

    if (schema.integer && !Number.isInteger(value)) {
      this.addError(path, `Must be an integer`, 'INTEGER_REQUIRED', value);
    }

    if (schema.precision !== undefined) {
      const decimals = value.toString().split('.')[1]?.length || 0;
      if (decimals > schema.precision) {
        this.addError(path, `Maximum precision is ${schema.precision}`, 'PRECISION_ERROR', value);
      }
    }

    if (schema.validate) {
      const customError = schema.validate(value);
      if (customError) {
        this.addError(path, customError, 'CUSTOM_VALIDATION', value);
      }
    }

    return value;
  }

  private validateBoolean(value: unknown, schema: BooleanSchema, path: string): boolean | undefined {
    if (typeof value === 'string') {
      if (value.toLowerCase() === 'true') return true;
      if (value.toLowerCase() === 'false') return false;
    }

    if (typeof value !== 'boolean') {
      this.addError(path, `Expected boolean, got ${typeof value}`, 'TYPE_ERROR', value);
      return undefined;
    }

    if (schema.validate) {
      const customError = schema.validate(value);
      if (customError) {
        this.addError(path, customError, 'CUSTOM_VALIDATION', value);
      }
    }

    return value;
  }

  private validateDate(value: unknown, schema: DateSchema, path: string): Date | undefined {
    let dateValue: Date;

    if (typeof value === 'string') {
      dateValue = new Date(value);
    } else if (value instanceof Date) {
      dateValue = value;
    } else if (typeof value === 'number') {
      dateValue = new Date(value);
    } else {
      this.addError(path, `Expected date, got ${typeof value}`, 'TYPE_ERROR', value);
      return undefined;
    }

    if (isNaN(dateValue.getTime())) {
      this.addError(path, `Invalid date`, 'INVALID_DATE', value);
      return undefined;
    }

    if (schema.minDate && dateValue < schema.minDate) {
      this.addError(path, `Date must be after ${schema.minDate.toISOString()}`, 'MIN_DATE', value);
    }

    if (schema.maxDate && dateValue > schema.maxDate) {
      this.addError(path, `Date must be before ${schema.maxDate.toISOString()}`, 'MAX_DATE', value);
    }

    if (schema.validate) {
      const customError = schema.validate(dateValue);
      if (customError) {
        this.addError(path, customError, 'CUSTOM_VALIDATION', value);
      }
    }

    return dateValue;
  }

  private validateArray(value: unknown, schema: ArraySchema, path: string): unknown[] | undefined {
    if (!Array.isArray(value)) {
      this.addError(path, `Expected array, got ${typeof value}`, 'TYPE_ERROR', value);
      return undefined;
    }

    if (schema.minItems !== undefined && value.length < schema.minItems) {
      this.addError(path, `Minimum items is ${schema.minItems}`, 'MIN_ITEMS', value);
    }

    if (schema.maxItems !== undefined && value.length > schema.maxItems) {
      this.addError(path, `Maximum items is ${schema.maxItems}`, 'MAX_ITEMS', value);
    }

    const result: unknown[] = [];
    
    for (let i = 0; i < value.length; i++) {
      const itemPath = `${path}[${i}]`;
      const validatedItem = this.validateField(value[i], schema.items, itemPath);
      result.push(validatedItem);
    }

    if (schema.unique) {
      const seen = new Set();
      const duplicates: number[] = [];
      
      result.forEach((item, index) => {
        const serialized = JSON.stringify(item);
        if (seen.has(serialized)) {
          duplicates.push(index);
        } else {
          seen.add(serialized);
        }
      });

      if (duplicates.length > 0) {
        this.addError(path, `Duplicate items found at indices: ${duplicates.join(', ')}`, 'DUPLICATE_ITEMS', value);
      }
    }

    if (schema.validate) {
      const customError = schema.validate(result);
      if (customError) {
        this.addError(path, customError, 'CUSTOM_VALIDATION', value);
      }
    }

    return result;
  }

  private validateObject(value: unknown, schema: ObjectSchema, path: string): Record<string, unknown> | undefined {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      this.addError(path, `Expected object, got ${typeof value}`, 'TYPE_ERROR', value);
      return undefined;
    }

    const result: Record<string, unknown> = {};
    const inputObj = value as Record<string, unknown>;

    // Validate defined properties
    for (const [key, propSchema] of Object.entries(schema.properties)) {
      const propPath = path ? `${path}.${key}` : key;
      const validatedValue = this.validateField(inputObj[key], propSchema, propPath);
      result[key] = validatedValue;
    }

    // Handle additional properties
    if (!schema.additionalProperties) {
      const extraKeys = Object.keys(inputObj).filter(key => !schema.properties[key]);
      if (extraKeys.length > 0) {
        this.addWarning(`Additional properties found: ${extraKeys.join(', ')}`);
      }
    } else {
      // Include additional properties
      Object.keys(inputObj).forEach(key => {
        if (!schema.properties[key]) {
          result[key] = inputObj[key];
        }
      });
    }

    if (schema.validate) {
      const customError = schema.validate(result);
      if (customError) {
        this.addError(path, customError, 'CUSTOM_VALIDATION', value);
      }
    }

    return result;
  }

  private validateFormat(value: string, format: string): boolean {
    switch (format) {
      case 'email':
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      case 'url':
        try {
          new URL(value);
          return true;
        } catch {
          return false;
        }
      case 'uuid':
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
      case 'phone':
        return /^\+?[\d\s\-\(\)]{10,}$/.test(value);
      default:
        return true;
    }
  }

  private addError(field: string, message: string, code: string, value?: unknown): void {
    this.errors.push({ field, message, code, value });
  }

  private addWarning(message: string): void {
    this.warnings.push(message);
  }
}

export class DataProcessor<T> {
  private validator = new DataValidator();

  constructor(private schema: SchemaDefinition) {}

  validate(input: unknown): ValidationResult<T> {
    return this.validator.validate<T>(input, this.schema);
  }

  transform(input: T): T {
    // Apply transformations based on schema
    return this.applyTransformations(input, this.schema) as T;
  }

  serialize(data: T): string {
    return JSON.stringify(data, null, 2);
  }

  private applyTransformations(value: unknown, schema: SchemaDefinition): unknown {
    if (schema.transform) {
      try {
        value = schema.transform(value);
      } catch {
        return value;
      }
    }

    if (schema.type === 'object' && typeof value === 'object' && value !== null) {
      const objectSchema = schema as ObjectSchema;
      const result: Record<string, unknown> = {};
      const inputObj = value as Record<string, unknown>;

      for (const [key, propSchema] of Object.entries(objectSchema.properties)) {
        if (inputObj[key] !== undefined) {
          result[key] = this.applyTransformations(inputObj[key], propSchema);
        }
      }
      return result;
    }

    if (schema.type === 'array' && Array.isArray(value)) {
      const arraySchema = schema as ArraySchema;
      return value.map(item => this.applyTransformations(item, arraySchema.items));
    }

    return value;
  }
}

// Utility functions for common schemas
export function createStringSchema(options: Partial<StringSchema> = {}): StringSchema {
  return { type: 'string', ...options };
}

export function createNumberSchema(options: Partial<NumberSchema> = {}): NumberSchema {
  return { type: 'number', ...options };
}

export function createBooleanSchema(options: Partial<BooleanSchema> = {}): BooleanSchema {
  return { type: 'boolean', ...options };
}

export function createDateSchema(options: Partial<DateSchema> = {}): DateSchema {
  return { type: 'date', ...options };
}

export function createArraySchema(items: SchemaDefinition, options: Partial<ArraySchema> = {}): ArraySchema {
  return { type: 'array', items, ...options };
}

export function createObjectSchema(properties: Record<string, SchemaDefinition>, options: Partial<ObjectSchema> = {}): ObjectSchema {
  return { type: 'object', properties, ...options };
}

// Example usage
export const userSchema = createObjectSchema({
  name: createStringSchema({ required: true, minLength: 2, maxLength: 50 }),
  email: createStringSchema({ required: true, format: 'email' }),
  age: createNumberSchema({ required: true, min: 0, max: 120, integer: true }),
  isActive: createBooleanSchema({ default: true }),
  tags: createArraySchema(createStringSchema(), { maxItems: 10 }),
  profile: createObjectSchema({
    bio: createStringSchema({ maxLength: 500 }),
    website: createStringSchema({ format: 'url' }),
    joinedAt: createDateSchema({ required: true })
  })
});

export default DataProcessor;
