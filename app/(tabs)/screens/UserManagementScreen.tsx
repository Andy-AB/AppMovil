import { UserData, useAuth } from '@/contexts/AuthContext';
import appFirebase from '@/hooks/credenciales';
import { collection, doc, getDocs, getFirestore, updateDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CustomButton } from './CustomButton';
import { styles } from './styles';
import type { DrawerNav } from './types';

export default function UserManagementScreen({ navigation }: { navigation: DrawerNav }) {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  
  // Estados para edición
  const [editNombre, setEditNombre] = useState('');
  const [editApellidos, setEditApellidos] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editTelefono, setEditTelefono] = useState('');
  const [editRol, setEditRol] = useState<'ADMIN' | 'USER'>('USER');
  const [editStatus, setEditStatus] = useState<'activo' | 'suspendido'>('activo');
  const [editEstatusIne, setEditEstatusIne] = useState(false);
  const [saving, setSaving] = useState(false);

  const db = getFirestore(appFirebase);

  // Cargar usuarios desde Firebase
  const loadUsers = async () => {
    try {
      console.log('🔵 [USER_MGMT] Cargando usuarios desde Firestore...');
      setLoading(true);
      
      const usersCollection = collection(db, 'users');
      const querySnapshot = await getDocs(usersCollection);
      
      const loadedUsers: UserData[] = [];
      querySnapshot.forEach((doc) => {
        loadedUsers.push(doc.data() as UserData);
      });

      console.log('✅ [USER_MGMT] Usuarios cargados:', loadedUsers.length);
      setUsers(loadedUsers);
    } catch (error) {
      console.error('❌ [USER_MGMT] Error al cargar usuarios:', error);
      Alert.alert('Error', 'No se pudieron cargar los usuarios');
    } finally {
      setLoading(false);
    }
  };

  // Cargar usuarios al montar el componente
  useEffect(() => {
    loadUsers();
  }, []);

  // Iniciar edición de usuario
  const startEdit = (user: UserData) => {
    setEditingUser(user);
    setEditNombre(user.nombre);
    setEditApellidos(user.apellidos);
    setEditEmail(user.email);
    setEditTelefono(user.telefono);
    setEditRol(user.rol);
    setEditStatus(user.status);
    setEditEstatusIne(user.estatusIne);
  };

  // Guardar cambios en Firebase
  const saveChanges = async () => {
    if (!editingUser) return;

    // Validaciones
    if (!editNombre.trim() || !editApellidos.trim()) {
      Alert.alert('Error', 'Nombre y apellidos son requeridos');
      return;
    }

    if (!editEmail.trim()) {
      Alert.alert('Error', 'El email es requerido');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editEmail)) {
      Alert.alert('Error', 'Por favor ingresa un email válido');
      return;
    }

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(editTelefono.replace(/[-\s]/g, ''))) {
      Alert.alert('Error', 'Por favor ingresa un teléfono válido (10 dígitos)');
      return;
    }

    setSaving(true);

    try {
      console.log('🔵 [USER_MGMT] Actualizando usuario:', editingUser.uid);
      
      const userRef = doc(db, 'users', editingUser.uid);
      const updatedData = {
        nombre: editNombre.trim(),
        apellidos: editApellidos.trim(),
        email: editEmail.toLowerCase().trim(),
        telefono: editTelefono.replace(/[-\s]/g, ''),
        rol: editRol,
        status: editStatus,
        estatusIne: editEstatusIne,
      };

      await updateDoc(userRef, updatedData);

      console.log('✅ [USER_MGMT] Usuario actualizado exitosamente');
      
      Alert.alert(
        'Éxito',
        `Usuario ${editNombre} ${editApellidos} actualizado correctamente`,
        [
          {
            text: 'OK',
            onPress: () => {
              setEditingUser(null);
              loadUsers(); // Recargar lista
            }
          }
        ]
      );
    } catch (error) {
      console.error('❌ [USER_MGMT] Error al actualizar usuario:', error);
      Alert.alert('Error', 'No se pudo actualizar el usuario. Intenta nuevamente.');
    } finally {
      setSaving(false);
    }
  };

  // Cancelar edición
  const cancelEdit = () => {
    setEditingUser(null);
    setEditNombre('');
    setEditApellidos('');
    setEditEmail('');
    setEditTelefono('');
    setEditRol('USER');
    setEditStatus('activo');
    setEditEstatusIne(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'activo':
        return '#27AE60';
      case 'suspendido':
        return '#E74C3C';
      case 'bloqueado':
        return '#95A5A6';
      default:
        return '#95A5A6';
    }
  };

  const getRolColor = (rol: string) => {
    return rol === 'ADMIN' ? '#3498DB' : '#9B59B6';
  };

  const UserCard = ({ user }: { user: UserData }) => (
    <View style={[styles.userCard, styles.cardShadow]}>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>
          {user.nombre} {user.apellidos}
        </Text>
        <Text style={styles.userEmail}>{user.email}</Text>
        <Text style={[styles.userEmail, { fontSize: 12, marginTop: 2 }]}>
          📱 {user.telefono}
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 5 }}>
          <Text style={[styles.userStatus, { 
            color: getRolColor(user.rol),
            fontSize: 11,
            fontWeight: 'bold'
          }]}>
            {user.rol === 'ADMIN' ? '👑 ADMIN' : '👤 USER'}
          </Text>
          <Text style={[styles.userStatus, { 
            color: getStatusColor(user.status),
            fontSize: 11,
            fontWeight: 'bold'
          }]}>
            {user.status === 'activo' ? '✅ ACTIVO' : '🚫 SUSPENDIDO'}
          </Text>
          {user.estatusIne && (
            <Text style={[styles.userStatus, { 
              color: '#27AE60',
              fontSize: 11,
              fontWeight: 'bold'
            }]}>
              🆔 INE ✓
            </Text>
          )}
        </View>
      </View>
      <View style={styles.statusContainer}>
        <CustomButton 
          title="Editar" 
          onPress={() => startEdit(user)} 
          color="#3498DB" 
          style={{ paddingVertical: 8, paddingHorizontal: 15, marginTop: 5 }} 
        />
      </View>
    </View>
  );

  // Renderizado condicional para loading
  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={styles.primaryColor.color} />
        <Text style={[styles.profileLabel, { marginTop: 20 }]}>Cargando usuarios...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
        <Text style={styles.menuButtonText}>☰</Text>
      </TouchableOpacity>

      <Text style={styles.screenTitle}>Gestión de Usuarios</Text>

      <View style={{ flexDirection: 'row', marginHorizontal: 20, marginBottom: 15, gap: 10 }}>
        <CustomButton 
          title="🔄 Recargar" 
          onPress={loadUsers} 
          color="#3498DB" 
          style={{ flex: 1 }} 
        />
        <CustomButton 
          title="Volver" 
          onPress={() => navigation.navigate('Inicio')} 
          color="#95A5A6" 
          style={{ flex: 1 }} 
        />
      </View>

      {editingUser && (
        <ScrollView style={styles.editModal}>
          <Text style={styles.editTitle}>
            Editar Usuario: {editingUser.nombre} {editingUser.apellidos}
          </Text>

          <Text style={styles.editLabel}>Nombre:</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Nombre" 
            placeholderTextColor="#999" 
            value={editNombre} 
            onChangeText={setEditNombre}
            editable={!saving}
          />

          <Text style={styles.editLabel}>Apellidos:</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Apellidos" 
            placeholderTextColor="#999" 
            value={editApellidos} 
            onChangeText={setEditApellidos}
            editable={!saving}
          />

          <Text style={styles.editLabel}>Email:</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Email" 
            placeholderTextColor="#999" 
            value={editEmail} 
            onChangeText={setEditEmail} 
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!saving}
          />

          <Text style={styles.editLabel}>Teléfono (10 dígitos):</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Teléfono" 
            placeholderTextColor="#999" 
            value={editTelefono} 
            onChangeText={setEditTelefono}
            keyboardType="phone-pad"
            maxLength={10}
            editable={!saving}
          />

          <Text style={styles.editLabel}>Rol:</Text>
          <View style={styles.statusOptions}>
            <TouchableOpacity
              style={[
                styles.statusButton, 
                { backgroundColor: '#3498DB' }, 
                editRol === 'ADMIN' && styles.statusButtonSelected
              ]}
              onPress={() => setEditRol('ADMIN')}
              disabled={saving}
            >
              <Text style={styles.statusButtonText}>👑 ADMIN</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.statusButton, 
                { backgroundColor: '#9B59B6' }, 
                editRol === 'USER' && styles.statusButtonSelected
              ]}
              onPress={() => setEditRol('USER')}
              disabled={saving}
            >
              <Text style={styles.statusButtonText}>👤 USER</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.editLabel}>Estado de la cuenta:</Text>
          <View style={styles.statusOptions}>
            <TouchableOpacity
              style={[
                styles.statusButton, 
                { backgroundColor: '#27AE60' }, 
                editStatus === 'activo' && styles.statusButtonSelected
              ]}
              onPress={() => setEditStatus('activo')}
              disabled={saving}
            >
              <Text style={styles.statusButtonText}>✅ ACTIVO</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.statusButton, 
                { backgroundColor: '#E74C3C' }, 
                editStatus === 'suspendido' && styles.statusButtonSelected
              ]}
              onPress={() => setEditStatus('suspendido')}
              disabled={saving}
            >
              <Text style={styles.statusButtonText}>🚫 SUSPENDIDO</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.editLabel}>Estado INE:</Text>
          <View style={styles.statusOptions}>
            <TouchableOpacity
              style={[
                styles.statusButton, 
                { backgroundColor: '#27AE60' }, 
                editEstatusIne === true && styles.statusButtonSelected
              ]}
              onPress={() => setEditEstatusIne(true)}
              disabled={saving}
            >
              <Text style={styles.statusButtonText}>✅ VERIFICADO</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.statusButton, 
                { backgroundColor: '#95A5A6' }, 
                editEstatusIne === false && styles.statusButtonSelected
              ]}
              onPress={() => setEditEstatusIne(false)}
              disabled={saving}
            >
              <Text style={styles.statusButtonText}>❌ NO VERIFICADO</Text>
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 20, marginBottom: 20 }}>
            <CustomButton 
              title="Cancelar" 
              onPress={cancelEdit} 
              color="#95A5A6" 
              style={{ width: '48%' }}
              disabled={saving}
            />
            {saving ? (
              <View style={{ width: '48%', justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#27AE60" />
              </View>
            ) : (
              <CustomButton 
                title="💾 Guardar" 
                onPress={saveChanges} 
                color="#27AE60" 
                style={{ width: '48%' }}
              />
            )}
          </View>
        </ScrollView>
      )}

      <ScrollView style={styles.contentArea}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
          <Text style={styles.sectionTitle}>
            Lista de Usuarios ({users.length})
          </Text>
          {currentUser?.rol === 'ADMIN' && (
            <Text style={[styles.userStatus, { color: '#3498DB', fontSize: 12 }]}>
              Administrador
            </Text>
          )}
        </View>

        {users.length === 0 ? (
          <View style={{ padding: 20, alignItems: 'center' }}>
            <Text style={styles.profileLabel}>No hay usuarios registrados</Text>
          </View>
        ) : (
          users.map((user) => (
            <UserCard key={user.uid} user={user} />
          ))
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}
