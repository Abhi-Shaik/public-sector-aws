// src/components/features/LoginForm.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/contexts/AuthContext';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { refreshUserData } = useAuth();

  // Middleware ensures only unauthenticated users can access login page
  // On successful login, middleware will handle redirect to dashboard

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const data = await response.json();
        if (response.status === 403 && data.code === 'UserNotConfirmedException') {
          window.location.href = `/confirm-signup?email=${encodeURIComponent(email)}`;
          return;
        }
        setError(data.error || 'Failed to log in');
      } else {
        // Refresh user data for UI state
        await refreshUserData();
        
        // Trigger page reload to let middleware handle redirect
        window.location.href = '/';
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input 
        type="email" 
        value={email} 
        onChange={(e) => setEmail(e.target.value)} 
        placeholder="Email" 
        required 
        disabled={isLoading}
      />
      <Input 
        type="password" 
        value={password} 
        onChange={(e) => setPassword(e.target.value)} 
        placeholder="Password" 
        required 
        disabled={isLoading}
      />
      <Button type="submit" disabled={isLoading}>
        {isLoading ? 'Logging in...' : 'Log In'}
      </Button>
      {error && <p className="text-red-500">{error}</p>}
    </form>
  );
}