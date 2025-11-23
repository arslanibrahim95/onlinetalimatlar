'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {

  id: string;

  email: string;

  name: string;

  role: 'SUPER_ADMIN' | 'TENANT_ADMIN' | 'HR_MANAGER' | 'SAFETY_EXPERT' | 'OCCUPATIONAL_DOCTOR' | 'DEPARTMENT_MANAGER' | 'EMPLOYEE';

  tenantId: string;

}



interface UserContextType {

  user: User | null;

  loading: boolean;

  login: (email: string, password: string) => Promise<void>;

  logout: () => Promise<void>;

  signup: (email: string, password: string, name: string) => Promise<void>;

  clearUser: () => void;

  isAdmin: boolean;

  fetchUser?: () => Promise<void>;

}



const UserContext = createContext<UserContextType | undefined>(undefined);



export function UserProvider({ children }: { children: ReactNode }) {

  const [user, setUser] = useState<User | null>(null);

  const [loading, setLoading] = useState(true);



  useEffect(() => {

    // Check if user is already logged in

    fetchCurrentUser();

  }, []);



  const fetchCurrentUser = async () => {

    try {

      // Check if auth is disabled for development

      if (process.env.NEXT_PUBLIC_AUTH_DISABLED === 'true') {

        // Create a default dev user for development

        const devUser: User = {

          id: 'dev-user',

          email: 'dev@local.com',

          name: 'Developer',

          role: 'SUPER_ADMIN',

          tenantId: 'dev-tenant'

        };

        setUser(devUser);

        // Store in sessionStorage for persistence

        sessionStorage.setItem('dev-user', JSON.stringify(devUser));

        setLoading(false);

        return;

      }



      const response = await fetch('/api/auth/me');

      if (response.ok) {

        const data = await response.json();

        setUser(data.user);

      }

    } catch (error) {

      console.error('Failed to fetch current user:', error);

    } finally {

      setLoading(false);

    }

  };



  const login = async (email: string, password: string) => {

    // Skip API call if auth is disabled for development

    if (process.env.NEXT_PUBLIC_AUTH_DISABLED === 'true') {

      const devUser: User = {

        id: 'dev-user',

        email: email,

        name: 'Developer',

        role: 'SUPER_ADMIN',

        tenantId: 'dev-tenant'

      };

      setUser(devUser);

      sessionStorage.setItem('dev-user', JSON.stringify(devUser));

      return;

    }



    const response = await fetch('/api/auth/login', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify({ email, password }),

    });



    if (!response.ok) {

      const error = await response.json();

      throw new Error(error.message || 'Login failed');

    }



    const data = await response.json();

    setUser(data.user);

  };



  const logout = async () => {

    // Skip API call if auth is disabled for development

    if (process.env.NEXT_PUBLIC_AUTH_DISABLED === 'true') {

      setUser(null);

      sessionStorage.removeItem('dev-user');

      return;

    }



    await fetch('/api/auth/logout', { method: 'POST' });

    setUser(null);

  };



  const signup = async (email: string, password: string, name: string) => {

    // Skip API call if auth is disabled for development

    if (process.env.NEXT_PUBLIC_AUTH_DISABLED === 'true') {

      const devUser: User = {

        id: 'dev-user',

        email: email,

        name: name,

        role: 'SUPER_ADMIN',

        tenantId: 'dev-tenant'

      };

      setUser(devUser);

      sessionStorage.setItem('dev-user', JSON.stringify(devUser));

      return;

    }



    const response = await fetch('/api/auth/signup', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify({ email, password, name }),

    });



    if (!response.ok) {

      const error = await response.json();

      throw new Error(error.message || 'Signup failed');

    }



    const data = await response.json();

    setUser(data.user);

  };



  const clearUser = () => {

    setUser(null);

    if (process.env.NEXT_PUBLIC_AUTH_DISABLED === 'true') {

      sessionStorage.removeItem('dev-user');

    }

  };



  const isAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'TENANT_ADMIN' || user?.role === 'HR_MANAGER' || user?.role === 'SAFETY_EXPERT' || user?.role === 'OCCUPATIONAL_DOCTOR';



  const fetchUser = async () => {

    await fetchCurrentUser();

  };



  return (

    <UserContext.Provider value={{ user, loading, login, logout, signup, clearUser, isAdmin, fetchUser }}>

      {children}

    </UserContext.Provider>

  );

}



export function useUser() {

  const context = useContext(UserContext);

  if (context === undefined) {

    throw new Error('useUser must be used within a UserProvider');

  }

  return context;

}
