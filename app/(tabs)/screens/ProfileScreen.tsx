import { useAuth } from '@/contexts/AuthContext';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import { CustomButton } from './CustomButton';
import { styles } from './styles';
import type { DrawerNav } from './types';

export default function ProfileScreen({ navigation }: { navigation: DrawerNav }) {
  const { user, loading, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoggingOut(true);
              await logout();
              navigation.navigate('Login');
            } catch (error) {
              console.error('Error al cerrar sesión:', error);
              Alert.alert('Error', 'No se pudo cerrar sesión. Intenta nuevamente.');
            } finally {
              setIsLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={styles.primaryColor.color} />
        <Text style={[styles.profileLabel, { marginTop: 20 }]}>Cargando perfil...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.screenTitle}>No hay sesión activa</Text>
        <View style={[styles.buttonSpacing, { marginTop: 20 }]}>
          <CustomButton 
            title="Ir a Login" 
            onPress={() => navigation.navigate('Login')} 
            color={styles.primaryColor.color} 
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
        <Text style={styles.menuButtonText}>☰</Text>
      </TouchableOpacity>

      <Text style={styles.screenTitle}>Mi Perfil</Text>

      <View style={styles.profileCard}>
        <Text style={styles.profileLabel}>Nombre Completo:</Text>
        <Text style={styles.profileValue}>{`${user.nombre} ${user.apellidos}`}</Text>

        <Text style={styles.profileLabel}>Email:</Text>
        <Text style={styles.profileValue}>{user.email}</Text>

        <Text style={styles.profileLabel}>Teléfono:</Text>
        <Text style={styles.profileValue}>{user.telefono}</Text>

        <View style={styles.divider} />

        <Text style={styles.profileLabel}>Rol:</Text>
        <Text style={[styles.profileValue, styles.impactNumber]}>
          {user.rol === 'ADMIN' ? '👑 Administrador' : '👤 Usuario'}
        </Text>

        <Text style={styles.profileLabel}>Estado:</Text>
        <Text style={[
          styles.profileValue,
          { color: user.status === 'activo' ? '#27AE60' : '#E74C3C' }
        ]}>
          {user.status === 'activo' ? '✅ Activo' : '🚫 Suspendido'}
        </Text>

        <Text style={styles.profileLabel}>Miembro desde:</Text>
        <Text style={styles.profileValue}>
          {new Date(user.fechaRegistro).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </Text>
      </View>

      <View style={styles.buttonSpacing}>
        <CustomButton 
          title="Editar Perfil" 
          onPress={() => Alert.alert('Próximamente', 'Función de edición en desarrollo')}
          color="#3498DB" 
        />
      </View>
      <View style={styles.buttonSpacing}>
        <CustomButton 
          title="Volver al Inicio" 
          onPress={() => navigation.navigate('Inicio')} 
          color="#95A5A6" 
        />
      </View>
      <View style={styles.buttonSpacing}>
        {isLoggingOut ? (
          <ActivityIndicator size="large" color="#E74C3C" />
        ) : (
          <CustomButton 
            title="Cerrar Sesión" 
            onPress={handleLogout} 
            color="#E74C3C" 
          />
        )}
      </View>
    </View>
  );
}
