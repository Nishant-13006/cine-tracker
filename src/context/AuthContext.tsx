import type { ReactNode } from 'react'
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  browserLocalPersistence,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  setPersistence,
  signOut,
} from 'firebase/auth'
import type { User } from 'firebase/auth'
import { auth } from '../lib/firebase'

interface AuthContextValue {
  user: User | null
  loading: boolean
  signInWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (email: string, password: string) => Promise<void>
  logOut: () => Promise<void>
}

interface FirebaseAuthError {
  code?: string
}

export function mapFirebaseAuthError(error: unknown): string {
  const code = (error as FirebaseAuthError | undefined)?.code

  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account already exists with this email.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.'
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email or password.'
    case 'auth/too-many-requests':
      return 'Too many login attempts. Please try again later.'
    default:
      return 'Authentication failed. Please try again.'
  }
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const authInFlightRef = useRef<Promise<void> | null>(null)

  useEffect(() => {
    let isMounted = true
    let unsubscribe = () => {}

    void setPersistence(auth, browserLocalPersistence)
      .catch(() => {
        // If setting persistence fails, Firebase still provides session state.
      })
      .finally(() => {
        unsubscribe = onAuthStateChanged(auth, (nextUser) => {
          if (!isMounted) {
            return
          }

          setUser(nextUser)
          setLoading(false)
        })
      })

    return () => {
      isMounted = false
      unsubscribe()
    }
  }, [])

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      signInWithEmail: async (email: string, password: string) => {
        if (authInFlightRef.current) {
          return authInFlightRef.current
        }

        const signInPromise = signInWithEmailAndPassword(auth, email, password)
          .then(() => {
            return
          })
          .finally(() => {
            authInFlightRef.current = null
          })

        authInFlightRef.current = signInPromise
        return signInPromise
      },
      signUpWithEmail: async (email: string, password: string) => {
        if (authInFlightRef.current) {
          return authInFlightRef.current
        }

        const signUpPromise = createUserWithEmailAndPassword(auth, email, password)
          .then(() => {
            return
          })
          .finally(() => {
            authInFlightRef.current = null
          })

        authInFlightRef.current = signUpPromise
        return signUpPromise
      },
      logOut: async () => {
        await signOut(auth)
      },
    }),
    [loading, user],
  )

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
