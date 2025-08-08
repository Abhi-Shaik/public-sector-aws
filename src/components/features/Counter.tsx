// src/components/features/Counter.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';

export function Counter() {
  const [count, setCount] = useState(0);

  const increment = () => {
    setCount((prevCount) => prevCount + 1);
  };

  const decrement = () => {
    setCount((prevCount) => prevCount - 1);
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-gray-100 dark:bg-gray-800 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-200">Counter</h2>
      <p className="text-5xl font-mono font-bold mb-6 text-indigo-600 dark:text-indigo-400">{count}</p>
      <div className="flex space-x-4">
        <Button onClick={decrement} variant="secondary">
          Decrement
        </Button>
        <Button onClick={increment}>
          Increment
        </Button>
      </div>
    </div>
  );
}