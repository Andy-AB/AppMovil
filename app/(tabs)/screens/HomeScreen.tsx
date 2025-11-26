import { useAuth } from '@/contexts/AuthContext';
import React from 'react';
import { Alert, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CustomButton } from './CustomButton';
import { styles } from './styles';
import type { DrawerNav } from './types';

export default function HomeScreen({ navigation }: { navigation: DrawerNav }) {
  const { user } = useAuth();
  const Cases = [
    { title: 'Juan tiene hambre', description: 'Juan lleva días sin poder comer, él tiene que comer.', image: "https://media.istockphoto.com/id/483691035/es/foto/ni%C3%B1o-de-brasil.jpg?s=612x612&w=0&k=20&c=nf_T3LnIgJKoP9TY2AsVYYeUJqd6zu6FbGKAVzfv8aI=" },
    { title: 'Lupita tiene frío', description: 'Lupita lleva varios días sin poder dormir ya que no cuenta con cobijas.', image: "https://www.shutterstock.com/shutterstock/photos/2251444137/display_1500/stock-photo-syrian-refugee-children-live-in-difficult-humanitarian-conditions-in-the-winter-which-caused-an-2251444137.jpg" },
    { title: 'Doña Mary te necesita', description: 'Doña Mary necesita comida para sus hijos.', image: "https://media.istockphoto.com/id/1477655254/es/foto/madre-e-hijos-frente-a-la-casa.jpg?s=612x612&w=0&k=20&c=d-ad5Fxe-2f3AEO3h67tnG9KMcbwaJfKrjzeNmKCWYc=" },
    { title: 'Estoy muy enferma', description: 'La señora Dolores ocupa medicamentos ya que lleva varios días enferma.', image: "https://media.istockphoto.com/id/182889335/es/foto/uros-mujer-en-la-isla-flotante.jpg?s=612x612&w=0&k=20&c=7BRUJ-f5EUwe4wgalnFV1d2XU1r535Ciy0Vjf77yaE8=" },
    { title: '¿Podrían ayudarme?', description: 'Don Ramón necesita ropa ya que él ya no cuenta con el recurso para comprar.', image: "https://www.ifad.org/documents/d/new-ifad.org/wherewework-man-standing-desert-86923?imagePreview=1" },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image
          source={{ uri: 'https://snack-code-uploads.s3.us-west-1.amazonaws.com/~asset/ed81ccfc98a246331292256fa82da90d' }}
          style={styles.logoImage}
          resizeMode="contain"
        />
        <View style={styles.headerInfo}>
          <Text style={styles.appName}>¡Aquí Estoy!</Text>
          <Text style={styles.taglineText}>
            {user ? `Hola, ${user.nombre} 👋` : 'Tu ayuda transforma vidas'}
          </Text>
        </View>
        <TouchableOpacity onPress={() => navigation.openDrawer()} style={{ marginLeft: 10, padding: 5 }}>
          <Text style={styles.menuButtonText}>☰</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.contentArea}>
        <Text style={styles.sectionTitle}>Casos urgentes cerca de ti:</Text>

        {Cases.map((item, index) => (
          <TouchableOpacity key={index} style={styles.productCard}>
            <Image source={{ uri: item.image }} style={styles.productImage} resizeMode="cover" />
            <View style={styles.productInfo}>
              <Text style={styles.caseTitle}>{item.title}</Text>
              <Text style={styles.caseDescription} numberOfLines={3}>{item.description}</Text>
              <View style={{ marginTop: 15 }}>
                <CustomButton
                  title="Detalles y Ayudar"
                  onPress={() => Alert.alert('Detalles', `Simulando navegación a detalles de ${item.title}`)}
                  color={styles.secondaryColor.color}
                  style={{ paddingVertical: 8 }}
                />
              </View>
            </View>
          </TouchableOpacity>
        ))}

        <View style={{ height: 10 }} />
      </ScrollView>

      <View style={styles.commentSection}>
        <TextInput style={styles.commentInput} placeholder="Escribe tu mensaje de apoyo..." placeholderTextColor="#888" />
        <CustomButton title="Enviar" onPress={() => Alert.alert('Comentario', 'Mensaje de apoyo enviado (simulación).')} color={styles.secondaryColor.color} style={{ height: 48, width: 80 }} />
      </View>

      <View style={styles.actionMenuContainer}>
        <CustomButton title="Usuarios" onPress={() => navigation.navigate('GestionUsuarios')} color={'#3498DB'} style={styles.actionButton} />
        <CustomButton title="Mi Perfil" onPress={() => navigation.navigate('Perfil')} color={styles.primaryColor.color} style={styles.actionButton} />
        <CustomButton title="Publicar" onPress={() => navigation.navigate('Publicar')} color={styles.secondaryColor.color} style={styles.actionButton} />
      </View>
    </View>
  );
}
