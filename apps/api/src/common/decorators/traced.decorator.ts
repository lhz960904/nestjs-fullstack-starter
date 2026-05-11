import { trace, SpanStatusCode } from '@opentelemetry/api';

export function Traced(name?: string): MethodDecorator {
  return (target, key, descriptor: PropertyDescriptor) => {
    const original = descriptor.value;
    const tracer = trace.getTracer('app');
    descriptor.value = async function (...args: unknown[]) {
      const spanName = name ?? `${target.constructor.name}.${String(key)}`;
      return tracer.startActiveSpan(spanName, async (span) => {
        try {
          const result = await original.apply(this, args);
          span.setStatus({ code: SpanStatusCode.OK });
          return result;
        } catch (e) {
          span.recordException(e as Error);
          span.setStatus({ code: SpanStatusCode.ERROR });
          throw e;
        } finally {
          span.end();
        }
      });
    };
    return descriptor;
  };
}
