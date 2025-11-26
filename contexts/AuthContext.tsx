import appFirebase from '@/hooks/credenciales';
import { User as FirebaseUser, getAuth, onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, getFirestore } from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useState } from 'react';

// Tipos
export type UserData = {
  uid: string;
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string;
  rol: 'ADMIN' | 'USER';
  status: 'activo' | 'suspendido';
  estatusIne: boolean;
  fechaRegistro: string;
  urlFotoPerfil?: string;
  urlIneFrente?: string;
};

type AuthContextType = {
  user: UserData | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  logout: () => Promise<void>;
  refreshUserData: () => Promise<void>;
};

// Crear contexto
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  const auth = getAuth(appFirebase);
  const db = getFirestore(appFirebase);

  // Obtener datos del usuario desde Firestore
  const fetchUserData = async (uid: string): Promise<UserData | null> => {
    try {
      console.log('🔵 [AUTH] Obteniendo datos del usuario:', uid);
      const userDoc = await getDoc(doc(db, 'users', uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data() as UserData;
        console.log('✅ [AUTH] Datos del usuario obtenidos:', userData);
        return userData;
      } else {
        console.log('❌ [AUTH] Usuario no encontrado en Firestore');
        return null;
      }
    } catch (error) {
      console.error('❌ [AUTH] Error al obtener datos del usuario:', error);
      return null;
    }
  };

  // Refrescar datos del usuario
  const refreshUserData = async () => {
    if (firebaseUser) {
      const userData = await fetchUserData(firebaseUser.uid);
      setUser(userData);
    }
  };

  // Cerrar sesión
  const logout = async () => {
    try {
      console.log('🔵 [AUTH] Cerrando sesión...');
      await signOut(auth);
      setUser(null);
      setFirebaseUser(null);
      console.log('✅ [AUTH] Sesión cerrada');
    } catch (error) {
      console.error('❌ [AUTH] Error al cerrar sesión:', error);
      throw error;
    }
  };

  // Escuchar cambios en la autenticación
  useEffect(() => {
    console.log('🔵 [AUTH] Inicializando listener de autenticación...');
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('🔵 [AUTH] Estado de autenticación cambió:', firebaseUser?.uid || 'No autenticado');
      
      setFirebaseUser(firebaseUser);

      if (firebaseUser) {
        // Usuario autenticado, obtener datos de Firestore
        const userData = await fetchUserData(firebaseUser.uid);
        setUser(userData);
      } else {
        // Usuario no autenticado
        setUser(null);
      }

      setLoading(false);
    });

    return () => {
      console.log('🔵 [AUTH] Desmontando listener de autenticación');
      unsubscribe();
    };
  }, []);

  const value = {
    user,
    firebaseUser,
    loading,
    logout,
    refreshUserData,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Hook personalizado
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}
