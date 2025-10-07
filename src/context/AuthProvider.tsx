/** @format */
'use client';
import React from 'react';
import { SessionProvider } from 'next-auth/react';
interface AuthProviderProps {
  children: React.ReactNode;
  session?: null;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  return <SessionProvider>{children}</SessionProvider>;
}
