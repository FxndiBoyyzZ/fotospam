"use client";

import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { LogOut, Shield } from 'lucide-react';
import SubmissionsTable from '@/components/admin/submissions-table';

export default function AdminDashboardPage() {
  const { user, logout, loading } = useAuth();

  if (loading) {
    return <div className="flex h-screen items-center justify-center"><p>Verificando autenticação...</p></div>
  }

  if (!user) {
    return null; // The AuthProvider will handle the redirect
  }
  
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Shield className="h-8 w-8 text-primary" />
              <h1 className="ml-3 text-xl font-semibold text-gray-900 dark:text-white">Painel de Administrador</h1>
            </div>
            <div className="flex items-center">
              <span className="text-sm text-gray-600 dark:text-gray-300 mr-4 hidden sm:block">{user.email}</span>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>
      <main>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <SubmissionsTable />
        </div>
      </main>
    </div>
  );
}
