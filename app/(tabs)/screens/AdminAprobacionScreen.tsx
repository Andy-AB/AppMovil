import { useAuth } from '@/contexts/AuthContext';
import appFirebase from '@/hooks/credenciales';
import { addDoc, collection, doc, getDocs, getFirestore, query, Timestamp, updateDoc, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { CustomButton } from './CustomButton';
import { styles } from './styles';
import type { DrawerNav, PendingUser } from './types';

const db = getFirestore(appFirebase);

export default function AdminAprobacionScreen({ navigation }: { navigation: DrawerNav }) {
  const { user } = useAuth(); // Usuario administrador actual
  const [pendientes, setPendientes] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [procesando, setProcesando] = useState(false);

  // Cargar usuarios con estatusIne: false
  useEffect(() => {
    cargarUsuariosPendientes();
  }, []);

  const cargarUsuariosPendientes = async () => {
    try {
      console.log('🔵 [APROBACION] Cargando usuarios con INE pendiente...');
      setLoading(true);
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('estatusIne', '==', false));
      const querySnapshot = await getDocs(q);

      const usuarios: PendingUser[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        usuarios.push({
          id: doc.id,
          nombre: data.nombre || 'Sin nombre',
          apellido: data.apellidos || '',
          email: data.email || 'Sin email',
          ineUrl: data.urlFotoPerfil || '',
          ineString: data.urlIneFrente || '',
          estado: 'pendiente',
          telefono: data.telefono || '',
          rol: data.rol || '',
        });
      });

      console.log(`✅ [APROBACION] ${usuarios.length} usuarios pendientes cargados`);
      setPendientes(usuarios);
    } catch (error) {
      console.error('❌ [APROBACION] Error al cargar usuarios pendientes:', error);
      Alert.alert('Error', 'No se pudieron cargar los usuarios pendientes.');
    } finally {
      setLoading(false);
    }
  };

  const crearAuditLog = async (
    userId: string,
    accion: 'Alta' | 'Rechazo',
    adminNombre: string,
    detalles: string
  ) => {
    try {
      console.log('🔵 [APROBACION] Creando registro de auditoría:', accion);
      const auditRef = collection(db, 'audit_logs');
      await addDoc(auditRef, {
        accion,
        adminNombre,
        adminUid: user?.uid || 'unknown',
        usuarioAfectadoUid: userId,
        detalles,
        fecha: Timestamp.now(),
      });
      console.log('✅ [APROBACION] Registro de auditoría creado');
    } catch (error) {
      console.error('❌ [APROBACION] Error al crear registro de auditoría:', error);
    }
  };

  const aprobarRegistro = async (userId: string, userNombre: string, userEmail: string) => {
    Alert.alert(
      'Confirmar Aprobación',
      `¿Está seguro de aprobar el INE de ${userNombre}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Aprobar',
          onPress: async () => {
            try {
              console.log('🔵 [APROBACION] Iniciando aprobación de usuario:', userId);
              setProcesando(true);

              // Actualizar estatusIne a true
              const userRef = doc(db, 'users', userId);
              await updateDoc(userRef, {
                estatusIne: true,
              });
              console.log('✅ [APROBACION] estatusIne actualizado a true');

              // Crear registro de auditoría
              await crearAuditLog(
                userId,
                'Alta',
                user ? `${user.nombre} ${user.apellidos}` : 'Admin',
                `Aprobación INE de ${userNombre} (${userEmail}). Usuario verificado correctamente.`
              );

              // Remover de la lista local
              setPendientes(prev => prev.filter(u => u.id !== userId));

              Alert.alert('Éxito', `Usuario ${userNombre} aprobado correctamente.`);
              console.log('✅ [APROBACION] Proceso de aprobación completado');
            } catch (error) {
              console.error('❌ [APROBACION] Error al aprobar usuario:', error);
              Alert.alert('Error', 'No se pudo aprobar el usuario. Intente nuevamente.');
            } finally {
              setProcesando(false);
            }
          },
        },
      ]
    );
  };

  const rechazarRegistro = async (userId: string, userNombre: string, userEmail: string) => {
    Alert.alert(
      'Confirmar Rechazo',
      `¿Está seguro de rechazar el INE de ${userNombre}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Rechazar',
          style: 'destructive',
          onPress: async () => {
            try {
              setProcesando(true);

              // Mantener estatusIne en false (ya está así)
              // Opcionalmente podrías agregar un campo de "rechazado"

              // Crear registro de auditoría
              await crearAuditLog(
                userId,
                'Rechazo',
                user ? `${user.nombre} ${user.apellidos}` : 'Admin',
                `Rechazo INE de ${userNombre} (${userEmail}). Documentación no aprobada.`
              );

              // Remover de la lista local
              setPendientes(prev => prev.filter(u => u.id !== userId));

              Alert.alert('Rechazado', 'El usuario ha sido rechazado.');
            } catch (error) {
              console.error('Error al rechazar usuario:', error);
              Alert.alert('Error', 'No se pudo rechazar el usuario. Intente nuevamente.');
            } finally {
              setProcesando(false);
            }
          },
        },
      ]
    );
  };

  const UserCard: React.FC<{ user: PendingUser }> = ({ user }) => (
    <View style={[styles.userCard, styles.cardShadow]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.userName}>{user.nombre} {user.apellido}</Text>
        <Text style={styles.userEmail}>{user.email}</Text>
        {user.telefono && <Text style={styles.userEmail}>Tel: {user.telefono}</Text>}
        {user.rol && <Text style={styles.userEmail}>Rol: {user.rol}</Text>}

        {user.ineUrl ? (
          <Image
            source={{ uri: user.ineUrl }}
            style={{ width: '100%', height: 150, borderRadius: 8, marginTop: 10 }}
            resizeMode="cover"
          />
        ) : (
          <View style={{ 
            width: '100%', 
            height: 150, 
            borderRadius: 8, 
            marginTop: 10, 
            backgroundColor: '#ECF0F1',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <Text style={{ color: '#95A5A6' }}>Sin imagen de INE</Text>
          </View>
        )}
      </View>
      <View style={{ marginTop: 10 }}>
        <CustomButton
          title="Aprobar"
          onPress={() => aprobarRegistro(user.id, user.nombre, user.email)}
          color="#1ABC9C"
          style={{ marginBottom: 10 }}
          disabled={procesando}
        />
        <CustomButton
          title="Rechazar"
          onPress={() => rechazarRegistro(user.id, user.nombre, user.email)}
          color="#E74C3C"
          disabled={procesando}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
        <Text style={styles.menuButtonText}>☰</Text>
      </TouchableOpacity>

      <Text style={styles.screenTitle}>Verificación de INE</Text>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#1ABC9C" />
          <Text style={{ marginTop: 10, color: '#95A5A6' }}>Cargando solicitudes...</Text>
        </View>
      ) : (
        <ScrollView style={styles.contentArea}>
          {pendientes.length === 0 ? (
            <Text style={{ textAlign: 'center', color: '#95A5A6', marginTop: 40 }}>
              No hay solicitudes pendientes de verificación.
            </Text>
          ) : (
            pendientes.map((user) => <UserCard key={user.id} user={user} />)
          )}
        </ScrollView>
      )}

      {procesando && (
        <View style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={{ color: '#fff', marginTop: 10 }}>Procesando...</Text>
        </View>
      )}
    </View>
  );
}