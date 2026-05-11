import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';
import { ZodSchema, infer as zInfer } from 'zod';

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata) {
    const schema = (metadata.metatype as unknown as { _zodSchema?: ZodSchema })?._zodSchema;
    if (!schema) return value;
    return schema.parse(value);
  }
}

export function ZodDto<T extends ZodSchema>(schema: T) {
  class Dto {
    static _zodSchema = schema;
  }
  return Dto as unknown as { new (): zInfer<T>; _zodSchema: T };
}
