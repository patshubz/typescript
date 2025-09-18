import {
  DataValidator,
  DataProcessor,
  createStringSchema,
  createNumberSchema,
  createBooleanSchema,
  createDateSchema,
  createArraySchema,
  createObjectSchema,
  userSchema,
  ValidationResult,
  ValidationError,
  SchemaDefinition
} from './solution';

describe('Advanced TypeScript Data Validation System', () => {
  let validator: DataValidator;
  let processor: DataProcessor<any>;

  beforeEach(() => {
    validator = new DataValidator();
    processor = new DataProcessor(userSchema);
  });

  describe('String Validation', () => {
    test('should validate valid strings', () => {
      const schema = createStringSchema({ required: true, minLength: 3, maxLength: 10 });
      const result = validator.validate('hello', schema);

      expect(result.valid).toBe(true);
      expect(result.data).toBe('hello');
      expect(result.errors).toHaveLength(0);
    });

    test('should reject strings that are too short', () => {
      const schema = createStringSchema({ minLength: 5 });
      const result = validator.validate('hi', schema);

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].code).toBe('MIN_LENGTH');
    });

    test('should reject strings that are too long', () => {
      const schema = createStringSchema({ maxLength: 5 });
      const result = validator.validate('toolongstring', schema);

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('MAX_LENGTH');
    });

    test('should validate email format', () => {
      const schema = createStringSchema({ format: 'email' });
      
      expect(validator.validate('test@example.com', schema).valid).toBe(true);
      expect(validator.validate('invalid-email', schema).valid).toBe(false);
    });

    test('should validate URL format', () => {
      const schema = createStringSchema({ format: 'url' });
      
      expect(validator.validate('https://example.com', schema).valid).toBe(true);
      expect(validator.validate('not-a-url', schema).valid).toBe(false);
    });

    test('should validate UUID format', () => {
      const schema = createStringSchema({ format: 'uuid' });
      
      expect(validator.validate('123e4567-e89b-12d3-a456-426614174000', schema).valid).toBe(true);
      expect(validator.validate('not-a-uuid', schema).valid).toBe(false);
    });

    test('should validate phone format', () => {
      const schema = createStringSchema({ format: 'phone' });
      
      expect(validator.validate('+1234567890', schema).valid).toBe(true);
      expect(validator.validate('123', schema).valid).toBe(false);
    });

    test('should validate pattern matching', () => {
      const schema = createStringSchema({ pattern: /^[A-Z][a-z]+$/ });
      
      expect(validator.validate('Hello', schema).valid).toBe(true);
      expect(validator.validate('hello', schema).valid).toBe(false);
    });

    test('should handle string transformation', () => {
      const schema = createStringSchema({ 
        transform: (value) => typeof value === 'string' ? value.toUpperCase() : value 
      });
      const result = validator.validate('hello', schema);

      expect(result.valid).toBe(true);
      expect(result.data).toBe('HELLO');
    });

    test('should handle custom validation', () => {
      const schema = createStringSchema({
        validate: (value) => value === 'forbidden' ? 'Value is forbidden' : null
      });

      expect(validator.validate('allowed', schema).valid).toBe(true);
      expect(validator.validate('forbidden', schema).valid).toBe(false);
    });
  });

  describe('Number Validation', () => {
    test('should validate valid numbers', () => {
      const schema = createNumberSchema({ required: true, min: 0, max: 100 });
      const result = validator.validate(50, schema);

      expect(result.valid).toBe(true);
      expect(result.data).toBe(50);
    });

    test('should convert string numbers', () => {
      const schema = createNumberSchema();
      const result = validator.validate('123', schema);

      expect(result.valid).toBe(true);
      expect(result.data).toBe(123);
    });

    test('should reject non-numeric strings', () => {
      const schema = createNumberSchema();
      const result = validator.validate('abc', schema);

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('TYPE_ERROR');
    });

    test('should validate minimum values', () => {
      const schema = createNumberSchema({ min: 10 });
      
      expect(validator.validate(15, schema).valid).toBe(true);
      expect(validator.validate(5, schema).valid).toBe(false);
    });

    test('should validate maximum values', () => {
      const schema = createNumberSchema({ max: 10 });
      
      expect(validator.validate(5, schema).valid).toBe(true);
      expect(validator.validate(15, schema).valid).toBe(false);
    });

    test('should validate integer requirement', () => {
      const schema = createNumberSchema({ integer: true });
      
      expect(validator.validate(10, schema).valid).toBe(true);
      expect(validator.validate(10.5, schema).valid).toBe(false);
    });

    test('should validate precision', () => {
      const schema = createNumberSchema({ precision: 2 });
      
      expect(validator.validate(10.12, schema).valid).toBe(true);
      expect(validator.validate(10.123, schema).valid).toBe(false);
    });

    test('should handle NaN values', () => {
      const schema = createNumberSchema();
      const result = validator.validate(NaN, schema);

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('TYPE_ERROR');
    });
  });

  describe('Boolean Validation', () => {
    test('should validate boolean values', () => {
      const schema = createBooleanSchema();
      
      expect(validator.validate(true, schema).valid).toBe(true);
      expect(validator.validate(false, schema).valid).toBe(true);
    });

    test('should convert string booleans', () => {
      const schema = createBooleanSchema();
      
      expect(validator.validate('true', schema).data).toBe(true);
      expect(validator.validate('false', schema).data).toBe(false);
    });

    test('should reject non-boolean values', () => {
      const schema = createBooleanSchema();
      const result = validator.validate(123, schema);

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('TYPE_ERROR');
    });
  });

  describe('Date Validation', () => {
    test('should validate Date objects', () => {
      const schema = createDateSchema();
      const date = new Date();
      const result = validator.validate(date, schema);

      expect(result.valid).toBe(true);
      expect(result.data).toEqual(date);
    });

    test('should parse date strings', () => {
      const schema = createDateSchema();
      const result = validator.validate('2023-01-01', schema);

      expect(result.valid).toBe(true);
      expect(result.data).toBeInstanceOf(Date);
    });

    test('should parse timestamps', () => {
      const schema = createDateSchema();
      const timestamp = Date.now();
      const result = validator.validate(timestamp, schema);

      expect(result.valid).toBe(true);
      expect(result.data).toBeInstanceOf(Date);
    });

    test('should reject invalid dates', () => {
      const schema = createDateSchema();
      const result = validator.validate('invalid-date', schema);

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_DATE');
    });

    test('should validate date ranges', () => {
      const minDate = new Date('2020-01-01');
      const maxDate = new Date('2025-01-01');
      const schema = createDateSchema({ minDate, maxDate });

      expect(validator.validate('2022-06-01', schema).valid).toBe(true);
      expect(validator.validate('2019-01-01', schema).valid).toBe(false);
      expect(validator.validate('2026-01-01', schema).valid).toBe(false);
    });
  });

  describe('Array Validation', () => {
    test('should validate arrays', () => {
      const schema = createArraySchema(createStringSchema());
      const result = validator.validate(['a', 'b', 'c'], schema);

      expect(result.valid).toBe(true);
      expect(result.data).toEqual(['a', 'b', 'c']);
    });

    test('should reject non-arrays', () => {
      const schema = createArraySchema(createStringSchema());
      const result = validator.validate('not-an-array', schema);

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('TYPE_ERROR');
    });

    test('should validate array length', () => {
      const schema = createArraySchema(createStringSchema(), { minItems: 2, maxItems: 4 });

      expect(validator.validate(['a'], schema).valid).toBe(false);
      expect(validator.validate(['a', 'b'], schema).valid).toBe(true);
      expect(validator.validate(['a', 'b', 'c', 'd', 'e'], schema).valid).toBe(false);
    });

    test('should validate unique items', () => {
      const schema = createArraySchema(createStringSchema(), { unique: true });

      expect(validator.validate(['a', 'b', 'c'], schema).valid).toBe(true);
      expect(validator.validate(['a', 'b', 'a'], schema).valid).toBe(false);
    });

    test('should validate array items', () => {
      const schema = createArraySchema(createNumberSchema({ min: 0 }));
      const result = validator.validate([1, -1, 3], schema);

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('[1]');
    });
  });

  describe('Object Validation', () => {
    test('should validate objects', () => {
      const schema = createObjectSchema({
        name: createStringSchema({ required: true }),
        age: createNumberSchema({ required: true })
      });

      const result = validator.validate({ name: 'John', age: 30 }, schema);

      expect(result.valid).toBe(true);
      expect(result.data).toEqual({ name: 'John', age: 30 });
    });
    
    test('should reject invalid object types', () => {
      const schema = createObjectSchema({});
      
      expect(validator.validate('string', schema).valid).toBe(false);
      expect(validator.validate([], schema).valid).toBe(false);
      expect(validator.validate(123, schema).valid).toBe(false);
      expect(validator.validate(true, schema).valid).toBe(false);
    });

    test('should validate required properties', () => {
      const schema = createObjectSchema({
        required_field: createStringSchema({ required: true })
      });

      const result = validator.validate({}, schema);

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('REQUIRED');
    });

    test('should handle nested objects', () => {
      const schema = createObjectSchema({
        user: createObjectSchema({
          name: createStringSchema({ required: true }),
          email: createStringSchema({ required: true, format: 'email' })
        })
      });

      const validData = {
        user: {
          name: 'John',
          email: 'john@example.com'
        }
      };

      const invalidData = {
        user: {
          name: 'John',
          email: 'invalid-email'
        }
      };

      expect(validator.validate(validData, schema).valid).toBe(true);
      expect(validator.validate(invalidData, schema).valid).toBe(false);
    });

    test('should handle additional properties', () => {
      const schema = createObjectSchema({
        name: createStringSchema()
      }, { additionalProperties: false });

      const result = validator.validate({ name: 'John', extra: 'value' }, schema);

      expect(result.valid).toBe(true);
      expect(result.warnings).toHaveLength(1);
      expect(result.warnings[0]).toContain('Additional properties found: extra');
    });
  });

  describe('Error Handling', () => {
    test('should handle transformation errors', () => {
      const schema = createStringSchema({
        transform: () => { throw new Error('Transform failed'); }
      });

      const result = validator.validate('test', schema);

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('TRANSFORM_ERROR');
    });

    test('should provide detailed error information', () => {
      const schema = createStringSchema({ minLength: 5 });
      const result = validator.validate('hi', schema);

      expect(result.errors[0]).toMatchObject({
        field: '',
        message: 'Minimum length is 5',
        code: 'MIN_LENGTH',
        value: 'hi'
      });
    });

    test('should handle multiple errors', () => {
      const schema = createObjectSchema({
        name: createStringSchema({ required: true, minLength: 3 }),
        age: createNumberSchema({ required: true, min: 0 })
      });

      const result = validator.validate({ name: 'Jo', age: -5 }, schema);

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(2);
    });
  });

  describe('DataProcessor', () => {
    test('should process valid data', () => {
      const validUser = {
        name: 'John Doe',
        email: 'john@example.com',
        age: 30,
        isActive: true,
        tags: ['developer', 'typescript'],
        profile: {
          bio: 'Software developer',
          website: 'https://johndoe.com',
          joinedAt: '2023-01-01T00:00:00Z'
        }
      };

      const result = processor.validate(validUser);

      expect(result.valid).toBe(true);
      expect(result.data).toBeDefined();
    });

    test('should transform data', () => {
      const schema = createObjectSchema({
        name: createStringSchema({ 
          transform: (value) => typeof value === 'string' ? value.toUpperCase() : value 
        })
      });

      const processor = new DataProcessor(schema);
      const transformed = processor.transform({ name: 'john' }) as { name: string };

      expect(transformed.name).toBe('JOHN');
    });

    test('should serialize data', () => {
      const data = { name: 'John', age: 30 };
      const serialized = processor.serialize(data);

      expect(typeof serialized).toBe('string');
      expect(JSON.parse(serialized)).toEqual(data);
    });
  });

  describe('Default Values and Nullable Fields', () => {
    test('should apply default values', () => {
      const schema = createStringSchema({ default: 'default_value' });
      const result = validator.validate(undefined, schema);

      expect(result.valid).toBe(true);
      expect(result.data).toBe('default_value');
    });

    test('should handle nullable fields', () => {
      const schema = createStringSchema({ nullable: true });
      const result = validator.validate(null, schema);

      expect(result.valid).toBe(true);
      expect(result.data).toBe(null);
    });

    test('should handle undefined optional fields', () => {
      const schema = createStringSchema({ required: false });
      const result = validator.validate(undefined, schema);

      expect(result.valid).toBe(true);
      expect(result.data).toBe(undefined);
    });
  });

  describe('Edge Cases', () => {
    test('should handle empty objects', () => {
      const schema = createObjectSchema({});
      const result = validator.validate({}, schema);

      expect(result.valid).toBe(true);
    });

    test('should handle empty arrays', () => {
      const schema = createArraySchema(createStringSchema());
      const result = validator.validate([], schema);

      expect(result.valid).toBe(true);
    });

    test('should handle deeply nested structures', () => {
      const deepSchema = createObjectSchema({
        level1: createObjectSchema({
          level2: createObjectSchema({
            level3: createObjectSchema({
              value: createStringSchema({ required: true })
            })
          })
        })
      });

      const deepData = {
        level1: {
          level2: {
            level3: {
              value: 'deep value'
            }
          }
        }
      };

      const result = validator.validate(deepData, deepSchema);

      expect(result.valid).toBe(true);
    });

    test('should handle unknown schema types', () => {
      const unknownSchema = { type: 'unknown' } as any;
      const result = validator.validate('value', unknownSchema);

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe('UNKNOWN_TYPE');
    });
  });

  // Additional Coverage Tests
  describe('Additional Coverage Tests', () => {
    test('should handle object with nullable schema', () => {
      const schema = createObjectSchema({
        name: createStringSchema()
      }, { nullable: true });

      const result = validator.validate(null, schema);
      expect(result.valid).toBe(true);
    });

    test('should handle precision edge cases', () => {
      const schema = createNumberSchema({ precision: 0 });
      
      expect(validator.validate(10, schema).valid).toBe(true);
      expect(validator.validate(10.1, schema).valid).toBe(false);
    });

    test('should handle custom validation with complex logic', () => {
      const schema = createStringSchema({
        validate: (value) => {
          if (typeof value === 'string' && value.length > 0) {
            return value.startsWith('test') ? null : 'Must start with test';
          }
          return 'Invalid string';
        }
      });

      expect(validator.validate('test123', schema).valid).toBe(true);
      expect(validator.validate('hello', schema).valid).toBe(false);
    });

    test('should handle array validation with custom function', () => {
      const schema = createArraySchema(createStringSchema(), {
        validate: (arr) => Array.isArray(arr) && arr.length <= 3 ? null : 'Too many items'
      });

      expect(validator.validate(['a', 'b'], schema).valid).toBe(true);
      expect(validator.validate(['a', 'b', 'c', 'd'], schema).valid).toBe(false);
    });

    test('should handle transformation in nested structures', () => {
      const schema = createObjectSchema({
        user: createObjectSchema({
          name: createStringSchema({ 
            transform: (value) => typeof value === 'string' ? value.trim() : value 
          })
        })
      });

      const result = validator.validate({ user: { name: '  John  ' } }, schema);
      expect(result.valid).toBe(true);
      expect((result.data as any).user.name).toBe('John');
    });
  });
});
