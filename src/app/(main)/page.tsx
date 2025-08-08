'use client';

import { Counter } from "@/components/features/Counter";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/contexts/AuthContext";

export default function HomePage() {
  const { user, logout } = useAuth();

  // Middleware ensures only authenticated users can access this page
  // No need for loading states or authentication checks

  const handleLogout = async () => {
    try {
      // Logout function handles cookie clearing and redirect
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <div className="w-full max-w-md">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Protected Dashboard</h1>
          <Button onClick={handleLogout} className="bg-red-600 hover:bg-red-700">
            Logout
          </Button>
        </div>
        
        {/* Show user info if available */}
        {user && (
          <div className="mb-4 p-3 bg-gray-100 rounded-lg">
            <p className="text-sm text-gray-600">Welcome back!</p>
            <p className="font-medium">{user.name}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
        )}
        
        <Counter />
      </div>
    </div>
  );
}