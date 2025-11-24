import React, { useState } from 'react';
import { Alert, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { CustomButton } from './CustomButton';
import { styles } from './styles';
import type { DrawerNav, PendingUser } from './types';

export default function AdminAprobacionScreen({ navigation }: { navigation: DrawerNav }) {
  const [pendientes, setPendientes] = useState<PendingUser[]>([
    {
      id: 1,
      nombre: 'Carlos Gómez',
      email: 'carlos@email.com',
      ineUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/INE_sample.jpg/320px-INE_sample.jpg',
      ineString: '4AAQSkZJRgABAQEASABIAAD', // Ejemplo de cadena base64
      estado: 'pendiente',
    },
    {
      id: 2,
      nombre: 'Lucía Pérez',
      email: 'lucia@email.com',
      ineUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/INE_ID_example.jpg/320px-INE_ID_example.jpg',
      ineString: '4AAQSkZJRgABAQEASABIAAD', // Ejemplo de cadena base64
      estado: 'pendiente',
    },
  ]);

  const aprobarRegistro = (id: number) => {
    setPendientes(prev => prev.filter(user => user.id !== id));
    Alert.alert('Registro aprobado', 'El usuario ha sido verificado correctamente.');
  };

  const rechazarRegistro = (id: number) => {
    setPendientes(prev => prev.filter(user => user.id !== id));
    Alert.alert('Registro rechazado', 'El usuario no ha sido aprobado.');
  };

  const UserCard: React.FC<{ user: PendingUser }> = ({ user }) => (
    <View style={[styles.userCard, styles.cardShadow]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.userName}>{user.nombre}</Text>
        <Text style={styles.userEmail}>{user.email}</Text>
        <Text style={styles.userEmail}>{user.ineString}</Text>

        <Image
          source={{ uri: user.ineUrl }}
          style={{ width: '100%', height: 150, borderRadius: 8, marginTop: 10 }}
          resizeMode="cover"
        />
      </View>
      <View style={{ marginTop: 10 }}>
        <CustomButton
          title="Aprobar"
          onPress={() => aprobarRegistro(user.id)}
          color="#1ABC9C"
          style={{ marginBottom: 10 }}
        />
        <CustomButton
          title="Rechazar"
          onPress={() => rechazarRegistro(user.id)}
          color="#E74C3C"
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Botón del menú lateral */}
      <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
        <Text style={styles.menuButtonText}>☰</Text>
      </TouchableOpacity>

      <Text style={styles.screenTitle}>Verificación de INE</Text>

      <ScrollView style={styles.contentArea}>
        {pendientes.length === 0 ? (
          <Text style={{ textAlign: 'center', color: '#95A5A6', marginTop: 40 }}>
            No hay solicitudes pendientes de verificación.
          </Text>
        ) : (
          pendientes.map((user) => <UserCard key={user.id} user={user} />)
        )}
      </ScrollView>
    </View>
  );
}
