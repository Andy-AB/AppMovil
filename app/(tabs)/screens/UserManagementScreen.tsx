import React, { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CustomButton } from './CustomButton';
import { styles } from './styles';
import type { DrawerNav, User } from './types';

const usuariosInit: User[] = [
  { id: 1, name: 'Juan Donante', email: 'juan@email.com', status: 'activo' },
  { id: 2, name: 'María Administradora', email: 'maria@admin.com', status: 'activo' },
  { id: 3, name: 'Pedro Bloqueado', email: 'pedro@email.com', status: 'bloqueado' },
  { id: 4, name: 'Ana Suspendida', email: 'ana@email.com', status: 'suspendido' },
  { id: 5, name: 'Luis Usuario', email: 'luis@email.com', status: 'activo' },
];

export default function UserManagementScreen({ navigation }: { navigation: DrawerNav }) {
  const [users, setUsers] = useState<User[]>(usuariosInit);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newStatus, setNewStatus] = useState('');

  const startEdit = (user: User) => {
    setEditingUser(user);
    setNewName(user.name);
    setNewEmail(user.email);
    setNewStatus(user.status);
  };

  const saveChanges = () => {
    if (!editingUser) return;

    const updatedUsers = users.map((user) => (user.id === editingUser.id ? { ...user, name: newName, email: newEmail, status: newStatus } : user));
    setUsers(updatedUsers);
    setEditingUser(null);
    Alert.alert('Éxito', `Información de ${newName} actualizada a estado: ${newStatus}.`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'activo':
        return '#1ABC9C';
      case 'suspendido':
        return '#F39C12';
      case 'bloqueado':
        return '#E74C3C';
      default:
        return '#95A5A6';
    }
  };

  const UserCard = ({ user }: { user: User }) => (
    <View style={[styles.userCard, styles.cardShadow]}>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{user.name}</Text>
        <Text style={styles.userEmail}>{user.email}</Text>
      </View>
      <View style={styles.statusContainer}>
        <Text style={[styles.userStatus, { color: getStatusColor(user.status) }]}>{user.status.toUpperCase()}</Text>
        <CustomButton title="Editar" onPress={() => startEdit(user)} color="#3498DB" style={{ paddingVertical: 5, width: 80, marginTop: 5 }} />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
        <Text style={styles.menuButtonText}>☰</Text>
      </TouchableOpacity>

      <Text style={styles.screenTitle}>Gestión de Usuarios</Text>

      <CustomButton title="Volver al Inicio" onPress={() => navigation.navigate('Inicio')} color="#95A5A6" style={{ marginHorizontal: 20, marginBottom: 15 }} />

      {editingUser && (
        <View style={styles.editModal}>
          <Text style={styles.editTitle}>Editar: {editingUser.name}</Text>

          <TextInput style={styles.input} placeholder="Nombre" placeholderTextColor="#999" value={newName} onChangeText={setNewName} />
          <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#999" value={newEmail} onChangeText={setNewEmail} keyboardType="email-address" />

          <Text style={styles.editLabel}>Cambiar Estado:</Text>
          <View style={styles.statusOptions}>
            {['activo', 'suspendido', 'bloqueado'].map((status) => (
              <TouchableOpacity
                key={status}
                style={[styles.statusButton, { backgroundColor: getStatusColor(status) }, newStatus === status && styles.statusButtonSelected]}
                onPress={() => setNewStatus(status)}
              >
                <Text style={styles.statusButtonText}>{status.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 }}>
            <CustomButton title="Cancelar" onPress={() => setEditingUser(null)} color="#95A5A6" style={{ width: '48%' }} />
            <CustomButton title="Guardar" onPress={saveChanges} color="#1ABC9C" style={{ width: '48%' }} />
          </View>
        </View>
      )}

      <ScrollView style={styles.contentArea}>
        <Text style={styles.sectionTitle}>Lista de Usuarios ({users.length})</Text>
        {users.map((user) => (
          <UserCard key={user.id} user={user} />
        ))}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}
