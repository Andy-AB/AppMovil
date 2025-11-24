import React, { useState } from 'react';
import { Alert, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CustomButton } from './CustomButton';
import { styles } from './styles';
import type { Caso, DrawerNav } from './types';

export default function PublicarScreen({ navigation }: { navigation: DrawerNav }) {
  const [nuevoDonante, setNuevoDonante] = useState('');
  const [nuevoNombreCaso, setNuevoNombreCaso] = useState('');
  const [nuevaDescripcionCaso, setNuevaDescripcionCaso] = useState('');
  const [casosPublicados, setCasosPublicados] = useState<Caso[]>([]);

  const publicarCaso = () => {
    if (nuevoDonante.trim() === '' || nuevoNombreCaso.trim() === '' || nuevaDescripcionCaso.trim() === '') {
      Alert.alert('Error', 'Por favor, completa todos los campos del caso.');
      return;
    }

    const nuevoCaso: Caso = {
      id: Date.now(),
      donante: nuevoDonante.trim(),
      titulo: nuevoNombreCaso.trim(),
      descripcion: nuevaDescripcionCaso.trim(),
      fecha: new Date().toLocaleDateString(),
    };

    setCasosPublicados((prevCasos) => [...prevCasos, nuevoCaso]);
    setNuevoDonante('');
    setNuevoNombreCaso('');
    setNuevaDescripcionCaso('');

    Alert.alert('Publicado', `El caso "${nuevoCaso.titulo}" ha sido publicado exitosamente.`);
  };

  const ListaCaso = ({ item }: { item: Caso }) => (
    <View style={{ padding: 15, borderBottomWidth: 1, borderBottomColor: '#E0E0E0', marginBottom: 5, backgroundColor: '#FFFFFF', borderRadius: 8, marginTop: 5 }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#FF6B6B' }}>{item.titulo}</Text>
      <Text style={{ fontSize: 14, color: '#4A4A4A', marginTop: 5 }}>
        <Text style={{ fontWeight: 'bold' }}>Donante:</Text> {item.donante}
      </Text>
      <Text style={{ fontSize: 13, color: '#7F8C8D', marginTop: 2 }}>
        <Text style={{ fontWeight: 'bold' }}>Descripción:</Text> {item.descripcion}
      </Text>
    </View>
  );

  return (
    <View style={styles.authContainer}>
      <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
        <Text style={styles.menuButtonText}>☰</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Enviar reporte</Text>

      <TextInput style={styles.input} placeholder="Nombre Completo del reportado" placeholderTextColor="#999" value={nuevoDonante} onChangeText={setNuevoDonante} />

      <TextInput style={styles.input} placeholder="Tipo de reporte " placeholderTextColor="#999" value={nuevoNombreCaso} onChangeText={setNuevoNombreCaso} />

      <TextInput style={[styles.input, styles.textArea]} placeholder="Razón del reporte" placeholderTextColor="#999" value={nuevaDescripcionCaso} onChangeText={setNuevaDescripcionCaso} multiline numberOfLines={4} />

      <View style={styles.buttonSpacing}>
        <CustomButton title="Enviar reporte" onPress={publicarCaso} color={styles.secondaryColor.color} />
      </View>

      <View style={styles.buttonSpacing}>
        <CustomButton title="Volver al Inicio" onPress={() => navigation.navigate('Inicio')} color="#95A5A6" isOutline />

        <Text style={[styles.sectionTitle, { marginTop: 15, marginBottom: 5 }]}>Reportes enviados ({casosPublicados.length})</Text>
        <FlatList data={casosPublicados} keyExtractor={(item) => item.id.toString()} renderItem={ListaCaso} style={{ marginTop: 10 }} ListEmptyComponent={() => (
          <View style={{ padding: 20, alignItems: 'center' }}>
            <Text style={{ color: '#95A5A6' }}>Aún no hay casos publicados.</Text>
          </View>
        )} />
      </View>
    </View>
  );
}
