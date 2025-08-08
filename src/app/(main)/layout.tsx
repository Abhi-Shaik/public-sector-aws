'use client';
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/Button";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();

  // Middleware ensures only authenticated users can access this layout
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold text-gray-800 dark:text-white">Secure App</h1>
            </div>
            <div className="flex items-center space-x-4">
              {user && (
                <span className="text-gray-600 dark:text-gray-300">
                  Welcome, {user.name}
                </span>
              )}
              <Button onClick={handleLogout} variant="outline">
                Logout
              </Button>
            </div>
          </div>
        </nav>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}