import appFirebase from '@/hooks/credenciales';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { collection, getDocs, getFirestore, query, where } from 'firebase/firestore';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Text, TextInput, View } from 'react-native';
import { CustomButton } from './CustomButton';
import { styles } from './styles';
import type { DrawerNav } from './types';

export default function LoginScreen({ navigation }: { navigation: DrawerNav }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const db = getFirestore(appFirebase);
  const auth = getAuth(appFirebase);

  const handleLogin = async () => {
    // Validaciones básicas
    if (!email || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Por favor ingresa un email válido');
      return;
    }

    setLoading(true);

    try {
      // Autenticar con Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Buscar el usuario en Firestore
      const usuariosRef = collection(db, 'usuarios');
      const q = query(usuariosRef, where('email', '==', email));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        Alert.alert('Error', 'Usuario no encontrado en la base de datos');
        await auth.signOut(); // Cerrar sesión si no existe en la BD
        setLoading(false);
        return;
      }

      // Obtener datos del usuario
      const userData = querySnapshot.docs[0].data();

      // Verificar si el usuario está activo
      if (userData.status === 'suspendido') {
        Alert.alert('Cuenta Suspendida', 'Tu cuenta ha sido suspendida. Contacta al administrador.');
        await auth.signOut();
        setLoading(false);
        return;
      }

      // Login exitoso
      console.log('Usuario autenticado:', {
        uid: user.uid,
        email: userData.email,
        nombre: userData.nombre,
        rol: userData.rol
      });

      
          
            
        navigation.navigate('AppDrawer')
          
        
      

    } catch (error: any) {
      console.error('Error en login:', error);
      
      let errorMessage = 'Ocurrió un error al iniciar sesión';
      
      switch (error.code) {
        case 'auth/invalid-email':
          errorMessage = 'El formato del email es inválido';
          break;
        case 'auth/user-not-found':
          errorMessage = 'No existe una cuenta con este email';
          break;
        case 'auth/wrong-password':
          errorMessage = 'La contraseña es incorrecta';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Demasiados intentos fallidos. Intenta más tarde';
          break;
        case 'auth/network-request-failed':
          errorMessage = 'Error de conexión. Verifica tu internet';
          break;
        case 'auth/invalid-credential':
          errorMessage = 'Email o contraseña incorrectos';
          break;
      }
      
      Alert.alert('Error de Autenticación', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.authContainer}>
      <Image
        source={{ uri: 'https://snack-code-uploads.s3.us-west-1.amazonaws.com/~asset/ed81ccfc98a246331292256fa82da90d' }}
        style={styles.logoLogin}
        resizeMode="contain"
      />
      <Text style={styles.title}>Bienvenido de nuevo</Text>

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
        placeholder="Contraseña" 
        placeholderTextColor="#999" 
        value={password} 
        onChangeText={setPassword} 
        secureTextEntry
        editable={!loading}
      />

      <View style={styles.buttonSpacing}>
        {loading ? (
          <ActivityIndicator size="large" color={styles.primaryColor.color} />
        ) : (
          <CustomButton 
            title="Iniciar Sesión" 
            onPress={handleLogin} 
            color={styles.primaryColor.color} 
          />
        )}
      </View>
      
      <View style={styles.buttonSpacing}>
        <CustomButton 
          title="Registrarse" 
          onPress={() => navigation.navigate('Registro')} 
          color={styles.secondaryColor.color} 
          isOutline={true}
        />
      </View>
    </View>
  );
}