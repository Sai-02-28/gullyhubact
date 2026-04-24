'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import Cookies from 'js-cookie';
import { authApi } from '@/lib/api';

interface User { id:string; email:string; name:string; role:'ADMIN'|'MANUFACTURER'|'BUYER'; }
interface Ctx { user:User|null; isLoading:boolean; isAuthenticated:boolean; login:(e:string,p:string)=>Promise<void>; logout:()=>void; }

const AuthCtx = createContext<Ctx>({ user:null, isLoading:true, isAuthenticated:false, login:async()=>{}, logout:()=>{} });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User|null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = Cookies.get('gh_token') || localStorage.getItem('gh_token');
    const stored = localStorage.getItem('gh_user');
    if (token && stored) { try { setUser(JSON.parse(stored)); } catch {} }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    const { accessToken, user: u } = res;
    Cookies.set('gh_token', accessToken, { expires: 7 });
    localStorage.setItem('gh_token', accessToken);
    localStorage.setItem('gh_user', JSON.stringify(u));
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    Cookies.remove('gh_token');
    localStorage.removeItem('gh_token');
    localStorage.removeItem('gh_user');
    setUser(null);
    window.location.href = '/auth/login';
  }, []);

  return (
    <AuthCtx.Provider value={{ user, isLoading, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
