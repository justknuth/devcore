import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface User {
  id: string;
  username: string;
  email: string;
  roles: string[];
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  toggleRole: () => void; // For local dev testing
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Attempt to fetch from Azure Static Web Apps /.auth/me endpoint
    const fetchSwaAuth = async () => {
      const savedRole = localStorage.getItem('devcore_role') || 'dev';

      try {
        const response = await fetch('/.auth/me');
        const payload = await response.json();
        const { clientPrincipal } = payload;

        if (clientPrincipal) {
          let roles = clientPrincipal.userRoles || ['anonymous', 'authenticated', 'dev'];
          
          // Apply local override for peeking
          if (savedRole === 'admin' && !roles.includes('admin')) {
            roles.push('admin');
          } else if (savedRole === 'dev' && roles.includes('admin')) {
            roles = roles.filter((r: string) => r !== 'admin');
          }

          setUser({
            id: clientPrincipal.userId,
            username: clientPrincipal.userDetails,
            email: clientPrincipal.userDetails,
            roles
          });
          // In SWA, the token is handled via cookies automatically, but we can set a dummy token for our fetch headers if needed
          setToken('swa-managed-token');
          return;
        }
      } catch (error) {
        console.log('SWA /.auth/me not found. Falling back to local mock auth.');
      }

      // Local Development Fallback
      setUser({
        id: '1',
        username: 'req.kyoshi',
        email: 'req.kyoshi@gmail.com',
        roles: savedRole === 'admin' ? ['admin', 'dev'] : ['dev']
      });
      setToken('mock-jwt-token-123');
    };

    fetchSwaAuth();
  }, []);

  const toggleRole = () => {
    setUser(prev => {
      if (!prev) return prev;
      const isAdmin = prev.roles.includes('admin');
      const newRoles = isAdmin ? ['dev'] : ['admin', 'dev'];
      localStorage.setItem('devcore_role', isAdmin ? 'dev' : 'admin');
      return {
        ...prev,
        roles: newRoles
      };
    });
  };

  return (
    <AuthContext.Provider value={{ user, token, toggleRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
