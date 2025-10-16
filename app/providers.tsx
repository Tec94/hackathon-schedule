"use client"

import { SessionProvider } from "next-auth/react"

/**
 * Providers component wraps the app with necessary context providers
 * SessionProvider from NextAuth makes the session available throughout the app
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
    </SessionProvider>
  )
}
