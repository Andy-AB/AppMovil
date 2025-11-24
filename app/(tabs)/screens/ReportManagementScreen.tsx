import React, { useState } from 'react';
import {
    Alert,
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
import type { DrawerNav, Report } from './types';

export default function ReportManagementScreen({ navigation }: { navigation: DrawerNav }) {
  // Reportes de ejemplo
  const [reports, setReports] = useState<Report[]>([
    {
      id: 1,
      casoId: 45,
      casoTitulo: 'Donación de Alimentos - Familia López',
      reportadoPor: 'Ana Torres',
      reportadoContra: 'Juan Pérez',
      motivo: 'fraude',
      descripcion: 'El donante no entregó los productos completos según lo prometido. Solo recibí la mitad de lo acordado.',
      evidencias: ['https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=400'],
      fecha: '2025-11-10 15:20:00',
      estado: 'pendiente',
    },
    {
      id: 2,
      casoId: 46,
      casoTitulo: 'Ropa de Invierno para Niños',
      reportadoPor: 'Carlos Ramírez',
      reportadoContra: 'María González',
      motivo: 'informacion_falsa',
      descripcion: 'La descripción del caso no coincide con la realidad. Las fotos publicadas no corresponden a la persona que recibió la ayuda.',
      evidencias: [
        'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400',
        'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400',
      ],
      fecha: '2025-11-10 13:45:00',
      estado: 'en_revision',
      resolucionAdmin: 'Investigando el caso. Se solicitó información adicional al reportado.',
    },
    {
      id: 3,
      casoId: 48,
      casoTitulo: 'Apoyo Educativo - Útiles Escolares',
      reportadoPor: 'Sistema',
      reportadoContra: 'Pedro Martínez',
      motivo: 'contenido_inapropiado',
      descripcion: 'Usuario ha publicado contenido ofensivo en los comentarios del caso.',
      fecha: '2025-11-09 18:30:00',
      estado: 'resuelto',
      resolucionAdmin: 'Usuario suspendido temporalmente. Contenido removido.',
      accionTomada: 'suspension_7_dias',
    },
    {
      id: 4,
      casoId: 50,
      casoTitulo: 'Medicamentos para Tratamiento',
      reportadoPor: 'Roberto Sánchez',
      reportadoContra: 'Luis García',
      motivo: 'otro',
      descripcion: 'El usuario está solicitando dinero en efectivo en lugar de la ayuda específica publicada.',
      fecha: '2025-11-09 14:00:00',
      estado: 'pendiente',
    },
  ]);

  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [actionType, setActionType] = useState<'resolver' | 'rechazar' | 'revisar'>('resolver');
  const [resolutionText, setResolutionText] = useState<string>('');
  const [actionTaken, setActionTaken] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('todos');

  // Filtrar reportes por estado
  const filteredReports = filterStatus === 'todos'
    ? reports
    : reports.filter((r) => r.estado === filterStatus);

  // Abrir modal de resolución
  const openResolutionModal = (report: Report, action: 'resolver' | 'rechazar' | 'revisar') => {
    setSelectedReport(report);
    setActionType(action);
    setResolutionText('');
    setActionTaken('');
    setModalVisible(true);
  };

  // Procesar resolución
  const handleSubmitResolution = () => {
    if (!selectedReport) return;

    if ((actionType === 'resolver' || actionType === 'revisar') && !resolutionText.trim()) {
      Alert.alert('Error', 'Por favor proporciona una descripción de la resolución');
      return;
    }

    const newState =
      actionType === 'resolver' ? 'resuelto' :
      actionType === 'rechazar' ? 'rechazado' :
      'en_revision';

    setReports((prev) =>
      prev.map((r) =>
        r.id === selectedReport.id
          ? {
              ...r,
              estado: newState,
              resolucionAdmin: resolutionText || undefined,
              accionTomada: actionTaken || undefined,
            }
          : r
      )
    );

    Alert.alert(
      'Éxito',
      `Reporte ${actionType === 'resolver' ? 'resuelto' : actionType === 'rechazar' ? 'rechazado' : 'marcado en revisión'}`,
      [{ text: 'OK', onPress: () => setModalVisible(false) }]
    );
  };

  // Obtener estilo según motivo
  const getReasonStyle = (motivo: Report['motivo']) => {
    switch (motivo) {
      case 'fraude':
        return { icon: '⚠️', color: '#E74C3C', label: 'Fraude' };
      case 'informacion_falsa':
        return { icon: '❌', color: '#F39C12', label: 'Información Falsa' };
      case 'contenido_inapropiado':
        return { icon: '🚫', color: '#9B59B6', label: 'Contenido Inapropiado' };
      case 'otro':
        return { icon: '❓', color: '#95A5A6', label: 'Otro' };
      default:
        return { icon: '📋', color: '#7F8C8D', label: 'Reporte' };
    }
  };

  // Obtener estilo según estado
  const getStatusStyle = (estado: Report['estado']) => {
    switch (estado) {
      case 'pendiente':
        return { color: '#F39C12', label: 'Pendiente' };
      case 'en_revision':
        return { color: '#3498DB', label: 'En Revisión' };
      case 'resuelto':
        return { color: '#1ABC9C', label: 'Resuelto' };
      case 'rechazado':
        return { color: '#95A5A6', label: 'Rechazado' };
      default:
        return { color: '#7F8C8D', label: 'Desconocido' };
    }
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

  // Renderizar tarjeta de reporte
  const renderReportCard = ({ item }: { item: Report }) => {
    const reasonStyle = getReasonStyle(item.motivo);
    const statusStyle = getStatusStyle(item.estado);

    return (
      <View style={[localStyles.reportCard, { borderLeftColor: reasonStyle.color }]}>
        {/* Header */}
        <View style={localStyles.reportHeader}>
          <View style={[localStyles.iconBadge, { backgroundColor: reasonStyle.color }]}>
            <Text style={localStyles.iconText}>{reasonStyle.icon}</Text>
          </View>
          <View style={localStyles.headerInfo}>
            <Text style={localStyles.reasonLabel}>{reasonStyle.label}</Text>
            <View style={[localStyles.statusBadge, { backgroundColor: statusStyle.color }]}>
              <Text style={localStyles.statusText}>{statusStyle.label}</Text>
            </View>
          </View>
        </View>

        {/* Caso reportado */}
        <View style={localStyles.caseInfo}>
          <Text style={localStyles.caseLabel}>Caso #{item.casoId}</Text>
          <Text style={localStyles.caseTitle}>{item.casoTitulo}</Text>
        </View>

        {/* Descripción del reporte */}
        <Text style={localStyles.reportDescription}>{item.descripcion}</Text>

        {/* Información de usuarios */}
        <View style={localStyles.usersInfo}>
          <View style={localStyles.userRow}>
            <Text style={localStyles.userLabel}>Reportado por:</Text>
            <Text style={localStyles.userName}>{item.reportadoPor}</Text>
          </View>
          <View style={localStyles.userRow}>
            <Text style={localStyles.userLabel}>Contra:</Text>
            <Text style={[localStyles.userName, { color: '#E74C3C' }]}>{item.reportadoContra}</Text>
          </View>
        </View>

        {/* Evidencias si existen */}
        {item.evidencias && item.evidencias.length > 0 && (
          <View style={localStyles.evidencesSection}>
            <Text style={localStyles.evidencesLabel}>Evidencias ({item.evidencias.length}):</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {item.evidencias.map((uri, index) => (
                <Image key={index} source={{ uri }} style={localStyles.evidenceThumbnail} />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Resolución si existe */}
        {item.resolucionAdmin && (
          <View style={localStyles.resolutionBox}>
            <Text style={localStyles.resolutionLabel}>Resolución del Administrador:</Text>
            <Text style={localStyles.resolutionText}>{item.resolucionAdmin}</Text>
            {item.accionTomada && (
              <Text style={localStyles.actionTaken}>Acción: {item.accionTomada}</Text>
            )}
          </View>
        )}

        <Text style={localStyles.reportDate}>{formatDate(item.fecha)}</Text>

        {/* Botones de acción (solo si no está resuelto/rechazado) */}
        {(item.estado === 'pendiente' || item.estado === 'en_revision') && (
          <View style={localStyles.actionButtons}>
            <CustomButton
              title="📋 Revisar"
              onPress={() => openResolutionModal(item, 'revisar')}
              color="#3498DB"
              style={{ flex: 1, marginRight: 8 }}
            />
            <CustomButton
              title="✅ Resolver"
              onPress={() => openResolutionModal(item, 'resolver')}
              color="#1ABC9C"
              style={{ flex: 1, marginRight: 8 }}
            />
            <CustomButton
              title="❌ Rechazar"
              onPress={() => openResolutionModal(item, 'rechazar')}
              color="#E74C3C"
              style={{ flex: 1 }}
            />
          </View>
        )}
      </View>
    );
  };

  // Botón de filtro
  const FilterButton = ({ label, value }: { label: string; value: string }) => (
    <TouchableOpacity
      style={[
        localStyles.filterButton,
        filterStatus === value && localStyles.filterButtonActive,
      ]}
      onPress={() => setFilterStatus(value)}
      activeOpacity={0.7}
    >
      <Text
        style={[
          localStyles.filterButtonText,
          filterStatus === value && localStyles.filterButtonTextActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={shared.container}>
      {/* Botón del menú lateral */}
      <TouchableOpacity onPress={() => navigation.openDrawer()} style={shared.menuButton}>
        <Text style={shared.menuButtonText}>☰</Text>
      </TouchableOpacity>

      <Text style={shared.screenTitle}>Reportes y Denuncias</Text>

      <View style={localStyles.contentWrapper}>
        {/* Filtros */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={localStyles.filtersContainer}
          contentContainerStyle={localStyles.filtersContent}
        >
          <FilterButton label="Todos" value="todos" />
          <FilterButton label="Pendientes" value="pendiente" />
          <FilterButton label="En Revisión" value="en_revision" />
          <FilterButton label="Resueltos" value="resuelto" />
          <FilterButton label="Rechazados" value="rechazado" />
        </ScrollView>

        {/* Contador */}
        <Text style={localStyles.countLabel}>
          {filteredReports.length} {filteredReports.length === 1 ? 'reporte' : 'reportes'}
        </Text>

        {/* Lista de reportes */}
        <FlatList
          data={filteredReports}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderReportCard}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <View style={localStyles.emptyContainer}>
              <Text style={localStyles.emptyIcon}>✅</Text>
              <Text style={localStyles.emptyText}>No hay reportes en esta categoría</Text>
            </View>
          }
        />
      </View>

      {/* Modal de resolución */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={localStyles.modalOverlay}>
          <ScrollView contentContainerStyle={localStyles.modalContent}>
            <Text style={shared.editTitle}>
              {actionType === 'resolver' ? 'Resolver Reporte' :
               actionType === 'rechazar' ? 'Rechazar Reporte' :
               'Marcar en Revisión'}
            </Text>

            {selectedReport && (
              <>
                <View style={localStyles.modalReportInfo}>
                  <Text style={localStyles.modalLabel}>Caso:</Text>
                  <Text style={localStyles.modalValue}>#{selectedReport.casoId} - {selectedReport.casoTitulo}</Text>
                  
                  <Text style={localStyles.modalLabel}>Motivo:</Text>
                  <Text style={localStyles.modalValue}>{getReasonStyle(selectedReport.motivo).label}</Text>
                </View>

                <Text style={shared.editLabel}>
                  {actionType === 'rechazar' ? 'Motivo del rechazo *' : 'Descripción de la resolución *'}
                </Text>
                <TextInput
                  style={[shared.input, shared.textArea]}
                  placeholder={
                    actionType === 'resolver'
                      ? 'Ej: Se verificó el caso y se tomaron medidas correctivas...'
                      : actionType === 'rechazar'
                      ? 'Ej: El reporte no tiene fundamento...'
                      : 'Ej: Se está investigando el caso...'
                  }
                  value={resolutionText}
                  onChangeText={setResolutionText}
                  multiline
                  numberOfLines={4}
                />

                {actionType === 'resolver' && (
                  <>
                    <Text style={shared.editLabel}>Acción tomada (opcional)</Text>
                    <TextInput
                      style={shared.input}
                      placeholder="Ej: suspension_7_dias, advertencia, caso_cerrado"
                      value={actionTaken}
                      onChangeText={setActionTaken}
                    />
                  </>
                )}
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
                title={actionType === 'resolver' ? 'Resolver' : actionType === 'rechazar' ? 'Rechazar' : 'Revisar'}
                onPress={handleSubmitResolution}
                color={
                  actionType === 'resolver' ? '#1ABC9C' :
                  actionType === 'rechazar' ? '#E74C3C' :
                  '#3498DB'
                }
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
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
  filtersContainer: {
    maxHeight: 60,
    marginBottom: 12,
  },
  filtersContent: {
    paddingVertical: 10,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  filterButtonActive: {
    backgroundColor: '#3498DB',
    borderColor: '#3498DB',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7F8C8D',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  countLabel: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 12,
    fontWeight: '500',
  },
  reportCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 5,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 22,
  },
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reasonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  caseInfo: {
    backgroundColor: '#F8F9FA',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  caseLabel: {
    fontSize: 12,
    color: '#95A5A6',
    fontWeight: '600',
    marginBottom: 4,
  },
  caseTitle: {
    fontSize: 15,
    color: '#34495E',
    fontWeight: '600',
  },
  reportDescription: {
    fontSize: 14,
    color: '#34495E',
    lineHeight: 20,
    marginBottom: 12,
  },
  usersInfo: {
    marginBottom: 12,
  },
  userRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  userLabel: {
    fontSize: 13,
    color: '#7F8C8D',
    fontWeight: '600',
    width: 110,
  },
  userName: {
    fontSize: 13,
    color: '#2C3E50',
    flex: 1,
    fontWeight: '600',
  },
  evidencesSection: {
    marginBottom: 12,
  },
  evidencesLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 8,
  },
  evidenceThumbnail: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 8,
    backgroundColor: '#F8F9FA',
  },
  resolutionBox: {
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#1ABC9C',
  },
  resolutionLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#27AE60',
    marginBottom: 6,
  },
  resolutionText: {
    fontSize: 13,
    color: '#2C3E50',
    lineHeight: 18,
  },
  actionTaken: {
    fontSize: 12,
    color: '#16A085',
    marginTop: 6,
    fontStyle: 'italic',
  },
  reportDate: {
    fontSize: 12,
    color: '#95A5A6',
    marginBottom: 12,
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
  modalReportInfo: {
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  modalLabel: {
    fontSize: 12,
    color: '#7F8C8D',
    fontWeight: '600',
    marginTop: 6,
  },
  modalValue: {
    fontSize: 14,
    color: '#2C3E50',
    fontWeight: '600',
    marginBottom: 8,
  },
  modalButtons: {
    flexDirection: 'row',
    marginTop: 20,
  },
});
