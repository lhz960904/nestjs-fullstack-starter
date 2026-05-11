import { createFileRoute } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { useExampleStore } from '@/stores/example';

export const Route = createFileRoute('/')({ component: HomePage });

function HomePage() {
  const { count, increment, reset } = useExampleStore();
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center space-y-6">
        <h1 className="text-4xl font-bold">NestJS Fullstack Starter</h1>
        <p className="text-muted-foreground">NestJS + React full-stack template</p>
        <div className="flex gap-4 justify-center">
          <Button onClick={increment}>Count: {count}</Button>
          <Button variant="outline" onClick={reset}>Reset</Button>
        </div>
      </div>
    </div>
  );
}
