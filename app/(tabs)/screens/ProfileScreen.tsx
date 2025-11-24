import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { CustomButton } from './CustomButton';
import { styles } from './styles';
import type { DrawerNav } from './types';

export default function ProfileScreen({ navigation }: { navigation: DrawerNav }) {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
        <Text style={styles.menuButtonText}>☰</Text>
      </TouchableOpacity>

      <Text style={styles.screenTitle}>Mi Perfil</Text>

      <View style={styles.profileCard}>
        <Text style={styles.profileLabel}>Nombre:</Text>
        <Text style={styles.profileValue}>Juan Donante</Text>

        <Text style={styles.profileLabel}>Email:</Text>
        <Text style={styles.profileValue}>juan@email.com</Text>

        <View style={styles.divider} />

        <Text style={styles.profileLabel}>Ayudas realizadas:</Text>
        <Text style={[styles.profileValue, styles.impactNumber]}>12</Text>
      </View>

      <View style={styles.buttonSpacing}>
        <CustomButton title="Editar Perfil" color="#3498DB" />
      </View>
      <View style={styles.buttonSpacing}>
        <CustomButton title="Historial de Ayudas" color="#3498DB" />
      </View>
      <View style={styles.buttonSpacing}>
        <CustomButton title="Volver al Inicio" onPress={() => navigation.navigate('Inicio')} color="#95A5A6" />
      </View>
      <View style={styles.buttonSpacing}>
        <CustomButton title="Cerrar Sesión" onPress={() => navigation.navigate('Login')} color="#E74C3C" />
      </View>
    </View>
  );
}
