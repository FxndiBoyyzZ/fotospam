"use client";

import { createContext, useState, useEffect, ReactNode } from 'react';
import { getAuth, onAuthStateChanged, User, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { app } from '@/lib/firebase';
import { usePathname, useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const adminEmail = "pam@admin.com";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const auth = getAuth(app);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      if (result.user.email !== adminEmail) {
        await signOut(auth);
        throw new Error("Acesso não autorizado.");
      }
    } catch (error) {
      console.error("Google sign-in error:", error);
      if ((error as any).code === 'auth/popup-closed-by-user') {
        throw new Error("O pop-up de login foi fechado antes da conclusão.");
      }
      throw error;
    }
  };

  const logout = async () => {
    await signOut(auth);
    router.push('/admin');
  };
  
  // Protection logic
  useEffect(() => {
    if (loading) return;

    const isAdminRoute = pathname.startsWith('/admin/dashboard');

    if (isAdminRoute) {
      if (!user) {
        router.replace('/admin');
      } else if (user.email !== adminEmail) {
        // Log out the unauthorized user and redirect
        signOut(auth).then(() => {
          router.replace('/admin?error=unauthorized');
        });
      }
    }
  }, [user, loading, pathname, router, auth]);

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
