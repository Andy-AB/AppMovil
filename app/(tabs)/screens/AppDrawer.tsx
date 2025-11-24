import { createDrawerNavigator } from '@react-navigation/drawer';
import React from 'react';
import { useWindowDimensions } from 'react-native';
import AdminAprobacionScreen from './AdminAprobacionScreen';
import AdminDashboardScreen from './AdminDashboardScreen';
import AuditLogScreen from './AuditLogScreen';
import CaseValidationScreen from './CaseValidationScreen';
import CategoryManagementScreen from './CategoryManagementScreen';
import HomeScreen from './HomeScreen';
import ProfileScreen from './ProfileScreen';
import PublicarScreen from './PublicarScreen';
import ReportManagementScreen from './ReportManagementScreen';
import { styles } from './styles';
import UserManagementScreen from './UserManagementScreen';

const Drawer = createDrawerNavigator();

export default function AppDrawer() {
  const dimensions = useWindowDimensions();

  return (
    <Drawer.Navigator
      initialRouteName="Inicio"
      screenOptions={{
        headerShown: false,
        drawerType: dimensions.width >= 768 ? 'permanent' : 'front',
        drawerActiveTintColor: styles.primaryColor.color,
        drawerInactiveTintColor: styles.textColor.color,
        drawerStyle: {
          backgroundColor: styles.backgroundColor.color,
        },
      }}
    >
      <Drawer.Screen name="Inicio" component={HomeScreen} options={{ title: 'Inicio' }} />
      <Drawer.Screen name="AdminDashboard" component={AdminDashboardScreen} options={{ title: 'Panel Admin' }} />
      <Drawer.Screen name="Publicar" component={PublicarScreen} options={{ title: 'Publicar Caso' }} />
      <Drawer.Screen name="Perfil" component={ProfileScreen} options={{ title: 'Mi Perfil' }} />
      <Drawer.Screen name="GestionUsuarios" component={UserManagementScreen} options={{ title: 'Gestión de Usuarios' }} />
      <Drawer.Screen name="GestionCategorias" component={CategoryManagementScreen} options={{ title: 'Gestión de Categorías' }} />
      <Drawer.Screen name="ValidacionCasos" component={CaseValidationScreen} options={{ title: 'Validación de Casos' }} />
      <Drawer.Screen name="Reportes" component={ReportManagementScreen} options={{ title: 'Reportes y Denuncias' }} />
      <Drawer.Screen name="Auditoria" component={AuditLogScreen} options={{ title: 'Historial de Auditoría' }} />
      <Drawer.Screen name="Aprobaciones" component={AdminAprobacionScreen} options={{ title: 'Verificación INE' }} />
    </Drawer.Navigator>
  );
}
