import appFirebase from '@/hooks/credenciales';
import { createUserWithEmailAndPassword, getAuth } from 'firebase/auth';
import { doc, getFirestore, setDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, View } from 'react-native';
import { CustomButton } from './CustomButton';
import { styles } from './styles';
import type { DrawerNav } from './types';

export default function RegisterScreen({ navigation }: { navigation: DrawerNav }) {
  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const auth = getAuth(appFirebase);
  const db = getFirestore(appFirebase);

  const handleRegister = async () => {
    // Validaciones
    if (!name || !lastName || !phone || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Por favor ingresa un email válido');
      return;
    }

    // Validar longitud de contraseña
    if (password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }

    // Validar que las contraseñas coincidan
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }

    // Validar formato de teléfono (10 dígitos)
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone.replace(/[-\s]/g, ''))) {
      Alert.alert('Error', 'Por favor ingresa un teléfono válido (10 dígitos)');
      return;
    }

    setLoading(true);

    try {
      // 1. Crear usuario en Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;

      console.log('Usuario creado en Authentication:', uid);

      // 2. Crear documento en Firestore con el mismo UID
      const userData = {
        uid: uid,
        nombre: name.trim(),
        apellidos: lastName.trim(),
        email: email.toLowerCase().trim(),
        telefono: phone.replace(/[-\s]/g, ''), // Eliminar guiones y espacios
        rol: 'ADMIN', // Todos los registros son administradores
        status: 'activo', // Usuarios activos por defecto
        estatusIne: false, // Admins no requieren INE
        fechaRegistro: new Date().toISOString(),
        urlFotoPerfil: '', // Se puede agregar después
        urlIneFrente: '', // No aplica para admins
      };

      await setDoc(doc(db, 'users', uid), userData);

      console.log('Usuario registrado en Firestore:', uid);

      // Registro exitoso
      Alert.alert(
        '¡Registro Exitoso!',
        `Bienvenido ${name}. Tu cuenta de administrador ha sido creada.`,
        [
          {
            text: 'Continuar',
            onPress: () => navigation.navigate('Login')
          }
        ]
      );

    } catch (error: any) {
      console.error('Error en registro:', error);
      
      let errorMessage = 'Ocurrió un error al registrar la cuenta';
      
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = 'Este email ya está registrado';
          break;
        case 'auth/invalid-email':
          errorMessage = 'El formato del email es inválido';
          break;
        case 'auth/operation-not-allowed':
          errorMessage = 'El registro de usuarios no está habilitado';
          break;
        case 'auth/weak-password':
          errorMessage = 'La contraseña es demasiado débil';
          break;
        case 'auth/network-request-failed':
          errorMessage = 'Error de conexión. Verifica tu internet';
          break;
      }
      
      Alert.alert('Error de Registro', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.authContainer}>
      <Text style={styles.title}>Registro de Administrador</Text>

      <TextInput 
        style={styles.input} 
        placeholder="Nombre" 
        placeholderTextColor="#999" 
        value={name} 
        onChangeText={setName}
        editable={!loading}
      />

      <TextInput 
        style={styles.input} 
        placeholder="Apellidos" 
        placeholderTextColor="#999" 
        value={lastName} 
        onChangeText={setLastName}
        editable={!loading}
      />

      <TextInput 
        style={styles.input} 
        placeholder="Teléfono (10 dígitos)" 
        placeholderTextColor="#999" 
        value={phone} 
        onChangeText={setPhone}
        keyboardType="phone-pad"
        maxLength={10}
        editable={!loading}
      />

      <TextInput 
        style={styles.input} 
        placeholder="Email" 
        placeholderTextColor="#999" 
        value={email} 
        onChangeText={setEmail} 
        keyboardType="email-address" 
        autoCapitalize="none"
        editable={!loading}
      />

      <TextInput 
        style={styles.input} 
        placeholder="Contraseña (mínimo 6 caracteres)" 
        placeholderTextColor="#999" 
        value={password} 
        onChangeText={setPassword} 
        secureTextEntry
        editable={!loading}
      />

      <TextInput 
        style={styles.input} 
        placeholder="Confirmar Contraseña" 
        placeholderTextColor="#999" 
        value={confirmPassword} 
        onChangeText={setConfirmPassword} 
        secureTextEntry
        editable={!loading}
      />

      <View style={styles.buttonSpacing}>
        {loading ? (
          <ActivityIndicator size="large" color={styles.secondaryColor.color} />
        ) : (
          <CustomButton 
            title="Registrarse como Admin" 
            onPress={handleRegister} 
            color={styles.secondaryColor.color} 
          />
        )}
      </View>

      <View style={styles.buttonSpacing}>
        <CustomButton 
          title="Volver a Login" 
          onPress={() => navigation.navigate('Login')} 
          color={styles.primaryColor.color} 
          isOutline={true}
          disabled={loading}
        />
      </View>
    </View>
  );
}