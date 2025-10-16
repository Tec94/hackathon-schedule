import NextAuth, { AuthOptions } from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"

/**
 * NextAuth Configuration
 *
 * This sets up authentication with:
 * 1. Google OAuth provider (for calendar access)
 * 2. Credentials provider (email/password login)
 *
 * The Google provider requests calendar scope to enable adding events
 */
export const authOptions: AuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          // Request Google Calendar access scope
          scope: "openid email profile https://www.googleapis.com/auth/calendar",
          // Ensure we get a refresh token
          access_type: "offline",
          prompt: "consent",
        },
      },
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        // In production, verify against a database
        // For now, this is a simple demonstration
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        // Mock user - in production, query your database
        // For demo purposes, accept any email with password "password123"
        const isValid = credentials.password === "password123"

        if (isValid) {
          return {
            id: "1",
            email: credentials.email,
            name: credentials.email.split("@")[0],
          }
        }

        return null
      }
    })
  ],
  callbacks: {
    /**
     * JWT Callback - Add access token to JWT
     * This stores the Google access token so we can use it for Calendar API calls
     */
    async jwt({ token, account, user }) {
      // Initial sign in
      if (account) {
        token.accessToken = account.access_token
        token.refreshToken = account.refresh_token
        token.provider = account.provider
      }

      if (user) {
        token.id = user.id
      }

      return token
    },
    /**
     * Session Callback - Add access token to session
     * This makes the access token available on the client side
     */
    async session({ session, token }) {
      session.accessToken = token.accessToken as string
      session.refreshToken = token.refreshToken as string
      session.provider = token.provider as string
      session.user.id = token.id as string

      return session
    }
  },
  pages: {
    signIn: '/auth/signin',
  },
  secret: process.env.NEXTAUTH_SECRET,
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
