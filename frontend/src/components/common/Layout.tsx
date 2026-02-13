import React from 'react'
import Navbar from './Navbar'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/router'

interface LayoutProps {
  children: React.ReactNode
  requireAuth?: boolean
  allowedRoles?: string[]
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  requireAuth = true,
  allowedRoles = [] 
}) => {
  const { isAuthenticated, loading, user, hasRole } = useAuth()
  const router = useRouter()

  React.useEffect(() => {
    if (!loading && requireAuth) {
      if (!isAuthenticated) {
        router.push('/')
      } else if (allowedRoles.length > 0 && !hasRole(allowedRoles)) {
        router.push('/dashboard')
      }
    }
  }, [loading, isAuthenticated, requireAuth, allowedRoles, router, hasRole])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (requireAuth && !isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {isAuthenticated && <Navbar />}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}

export default Layout