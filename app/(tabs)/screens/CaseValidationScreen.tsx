import React, { useState } from 'react';
import {
    Alert,
    Dimensions,
    FlatList,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { CustomButton } from './CustomButton';
import { styles as shared } from './styles';
import type { CaseWithEvidence, DrawerNav } from './types';

const screenWidth = Dimensions.get('window').width;

export default function CaseValidationScreen({ navigation }: { navigation: DrawerNav }) {
  // Casos pendientes de validación con evidencias
  const [cases, setCases] = useState<CaseWithEvidence[]>([
    {
      id: 1,
      casoId: 45,
      titulo: 'Donación de Alimentos - Familia López',
      descripcion: 'Entrega de despensa básica para familia de 5 integrantes',
      categoria: 'Alimentos',
      solicitante: 'María López',
      donante: 'Juan Pérez',
      evidencias: [
        'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=400',
        'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400',
      ],
      fechaSubida: '2025-11-10 14:30:00',
      estado: 'pendiente',
    },
    {
      id: 2,
      casoId: 46,
      titulo: 'Ropa de Invierno para Niños',
      descripcion: 'Entrega de chamarra, pantalones y zapatos',
      categoria: 'Ropa',
      solicitante: 'Ana Torres',
      donante: 'Roberto Sánchez',
      evidencias: [
        'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400',
        'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400',
        'https://images.unsplash.com/photo-1467043237213-65f2da53396f?w=400',
      ],
      fechaSubida: '2025-11-10 12:15:00',
      estado: 'pendiente',
    },
    {
      id: 3,
      casoId: 47,
      titulo: 'Medicamentos para Tratamiento',
      descripcion: 'Entrega de antibióticos y analgésicos recetados',
      categoria: 'Salud',
      solicitante: 'Carlos Ramírez',
      donante: 'Dra. Patricia Gómez',
      evidencias: [
        'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400',
      ],
      fechaSubida: '2025-11-09 16:45:00',
      estado: 'pendiente',
    },
  ]);

  const [selectedCase, setSelectedCase] = useState<CaseWithEvidence | null>(null);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [imageViewerVisible, setImageViewerVisible] = useState<boolean>(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [adminComment, setAdminComment] = useState<string>('');
  const [actionType, setActionType] = useState<'aprobar' | 'rechazar'>('aprobar');

  // Filtrar solo casos pendientes
  const pendingCases = cases.filter((c) => c.estado === 'pendiente');

  // Abrir modal de imagen
  const openImageViewer = (caseItem: CaseWithEvidence, imageIndex: number) => {
    setSelectedCase(caseItem);
    setSelectedImageIndex(imageIndex);
    setImageViewerVisible(true);
  };

  // Abrir modal de confirmación
  const openConfirmationModal = (caseItem: CaseWithEvidence, action: 'aprobar' | 'rechazar') => {
    setSelectedCase(caseItem);
    setActionType(action);
    setAdminComment('');
    setModalVisible(true);
  };

  // Procesar aprobación/rechazo
  const handleSubmit = () => {
    if (!selectedCase) return;

    if (actionType === 'rechazar' && !adminComment.trim()) {
      Alert.alert('Error', 'Por favor proporciona un motivo del rechazo');
      return;
    }

    setCases((prev) =>
      prev.map((c) =>
        c.id === selectedCase.id
          ? {
              ...c,
              estado: actionType === 'aprobar' ? 'aprobado' : 'rechazado',
              comentarioAdmin: adminComment || undefined,
            }
          : c
      )
    );

    Alert.alert(
      'Éxito',
      `Caso ${actionType === 'aprobar' ? 'aprobado' : 'rechazado'} correctamente`,
      [{ text: 'OK', onPress: () => setModalVisible(false) }]
    );
  };

  // Formatear fecha
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    };
    return date.toLocaleDateString('es-MX', options);
  };

  // Renderizar tarjeta de caso
  const renderCaseCard = ({ item }: { item: CaseWithEvidence }) => (
    <View style={localStyles.caseCard}>
      <View style={localStyles.caseHeader}>
        <View style={localStyles.badgeContainer}>
          <View style={[localStyles.badge, { backgroundColor: getCategoryColor(item.categoria) }]}>
            <Text style={localStyles.badgeText}>{item.categoria}</Text>
          </View>
          <Text style={localStyles.caseId}>Caso #{item.casoId}</Text>
        </View>
      </View>

      <Text style={localStyles.caseTitle}>{item.titulo}</Text>
      <Text style={localStyles.caseDescription}>{item.descripcion}</Text>

      <View style={localStyles.infoRow}>
        <Text style={localStyles.infoLabel}>Solicitante:</Text>
        <Text style={localStyles.infoValue}>{item.solicitante}</Text>
      </View>
      <View style={localStyles.infoRow}>
        <Text style={localStyles.infoLabel}>Donante:</Text>
        <Text style={localStyles.infoValue}>{item.donante}</Text>
      </View>
      <View style={localStyles.infoRow}>
        <Text style={localStyles.infoLabel}>Subido:</Text>
        <Text style={localStyles.infoValue}>{formatDate(item.fechaSubida)}</Text>
      </View>

      {/* Evidencias (miniaturas) */}
      <Text style={localStyles.evidenceTitle}>
        Evidencias ({item.evidencias.length}):
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={localStyles.thumbnailScroll}>
        {item.evidencias.map((uri, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => openImageViewer(item, index)}
            activeOpacity={0.8}
          >
            <Image source={{ uri }} style={localStyles.thumbnail} />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Botones de acción */}
      <View style={localStyles.actionButtons}>
        <CustomButton
          title="✅ Aprobar"
          onPress={() => openConfirmationModal(item, 'aprobar')}
          color="#1ABC9C"
          style={{ flex: 1, marginRight: 10 }}
        />
        <CustomButton
          title="❌ Rechazar"
          onPress={() => openConfirmationModal(item, 'rechazar')}
          color="#E74C3C"
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );

  // Obtener color según categoría
  const getCategoryColor = (categoria: string) => {
    const colors: Record<string, string> = {
      Alimentos: '#FF6B6B',
      Ropa: '#1ABC9C',
      Salud: '#3498DB',
      Educación: '#F39C12',
    };
    return colors[categoria] || '#95A5A6';
  };

  return (
    <View style={shared.container}>
      {/* Botón del menú lateral */}
      <TouchableOpacity onPress={() => navigation.openDrawer()} style={shared.menuButton}>
        <Text style={shared.menuButtonText}>☰</Text>
      </TouchableOpacity>

      <Text style={shared.screenTitle}>Validación de Casos</Text>

      <View style={localStyles.contentWrapper}>
        <Text style={localStyles.pendingCount}>
          {pendingCases.length} {pendingCases.length === 1 ? 'caso pendiente' : 'casos pendientes'}
        </Text>

        <FlatList
          data={pendingCases}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderCaseCard}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <View style={localStyles.emptyContainer}>
              <Text style={localStyles.emptyIcon}>✅</Text>
              <Text style={localStyles.emptyText}>No hay casos pendientes de validación</Text>
            </View>
          }
        />
      </View>

      {/* Modal de confirmación */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={localStyles.modalOverlay}>
          <View style={localStyles.modalContent}>
            <Text style={shared.editTitle}>
              {actionType === 'aprobar' ? 'Aprobar Caso' : 'Rechazar Caso'}
            </Text>

            {selectedCase && (
              <>
                <Text style={localStyles.modalCaseTitle}>{selectedCase.titulo}</Text>
                
                <Text style={shared.editLabel}>
                  {actionType === 'aprobar' ? 'Comentario (opcional)' : 'Motivo del rechazo *'}
                </Text>
                <TextInput
                  style={[shared.input, shared.textArea]}
                  placeholder={
                    actionType === 'aprobar'
                      ? 'Ej: Evidencia verificada correctamente'
                      : 'Ej: Las fotos no muestran claramente la entrega'
                  }
                  value={adminComment}
                  onChangeText={setAdminComment}
                  multiline
                  numberOfLines={4}
                />
              </>
            )}

            <View style={localStyles.modalButtons}>
              <CustomButton
                title="Cancelar"
                onPress={() => setModalVisible(false)}
                color="#95A5A6"
                style={{ flex: 1, marginRight: 10 }}
              />
              <CustomButton
                title={actionType === 'aprobar' ? 'Aprobar' : 'Rechazar'}
                onPress={handleSubmit}
                color={actionType === 'aprobar' ? '#1ABC9C' : '#E74C3C'}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de visor de imágenes */}
      <Modal
        visible={imageViewerVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setImageViewerVisible(false)}
      >
        <View style={localStyles.imageViewerOverlay}>
          <TouchableOpacity
            style={localStyles.closeButton}
            onPress={() => setImageViewerVisible(false)}
            activeOpacity={0.8}
          >
            <Text style={localStyles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          {selectedCase && (
            <>
              <Image
                source={{ uri: selectedCase.evidencias[selectedImageIndex] }}
                style={localStyles.fullImage}
                resizeMode="contain"
              />
              <View style={localStyles.imageCounter}>
                <Text style={localStyles.imageCounterText}>
                  {selectedImageIndex + 1} / {selectedCase.evidencias.length}
                </Text>
              </View>

              {/* Navegación entre imágenes */}
              {selectedCase.evidencias.length > 1 && (
                <View style={localStyles.imageNavigation}>
                  <TouchableOpacity
                    onPress={() =>
                      setSelectedImageIndex((prev) =>
                        prev > 0 ? prev - 1 : selectedCase.evidencias.length - 1
                      )
                    }
                    style={localStyles.navButton}
                    activeOpacity={0.7}
                  >
                    <Text style={localStyles.navButtonText}>‹ Anterior</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() =>
                      setSelectedImageIndex((prev) =>
                        prev < selectedCase.evidencias.length - 1 ? prev + 1 : 0
                      )
                    }
                    style={localStyles.navButton}
                    activeOpacity={0.7}
                  >
                    <Text style={localStyles.navButtonText}>Siguiente ›</Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

const localStyles = StyleSheet.create({
  contentWrapper: {
    flex: 1,
    paddingHorizontal: 20,
  },
  pendingCount: {
    fontSize: 15,
    color: '#7F8C8D',
    marginBottom: 15,
    fontWeight: '600',
  },
  caseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  caseHeader: {
    marginBottom: 12,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  caseId: {
    fontSize: 13,
    color: '#95A5A6',
    fontWeight: '600',
  },
  caseTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 8,
  },
  caseDescription: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 12,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  infoLabel: {
    fontSize: 13,
    color: '#95A5A6',
    fontWeight: '600',
    width: 90,
  },
  infoValue: {
    fontSize: 13,
    color: '#34495E',
    flex: 1,
  },
  evidenceTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginTop: 12,
    marginBottom: 8,
  },
  thumbnailScroll: {
    marginBottom: 16,
  },
  thumbnail: {
    width: 100,
    height: 100,
    borderRadius: 8,
    marginRight: 10,
    backgroundColor: '#F8F9FA',
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#95A5A6',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  modalCaseTitle: {
    fontSize: 16,
    color: '#34495E',
    marginBottom: 16,
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    marginTop: 20,
  },
  imageViewerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  fullImage: {
    width: screenWidth,
    height: '70%',
  },
  imageCounter: {
    position: 'absolute',
    top: 50,
    alignSelf: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  imageCounterText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  imageNavigation: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 40,
    justifyContent: 'space-between',
    width: screenWidth - 80,
  },
  navButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  navButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
