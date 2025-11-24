import React, { useState } from 'react';
import {
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { styles as shared } from './styles';
import type { AuditLog, DrawerNav } from './types';

export default function AuditLogScreen({ navigation }: { navigation: DrawerNav }) {
  // Datos de ejemplo del historial de auditoría
  const [allLogs] = useState<AuditLog[]>([
    {
      id: 1,
      fecha: '2025-11-10 14:30:00',
      tipo: 'alta',
      usuario: 'Admin Principal',
      descripcion: 'Nuevo usuario registrado',
      detalles: 'Usuario: María González (maria@example.com)',
    },
    {
      id: 2,
      fecha: '2025-11-10 13:15:00',
      tipo: 'caso_completado',
      usuario: 'Juan Pérez',
      descripcion: 'Caso de donación completado',
      detalles: 'Caso #45: Donación de alimentos para familia López',
    },
    {
      id: 3,
      fecha: '2025-11-10 11:45:00',
      tipo: 'bloqueo',
      usuario: 'Admin Principal',
      descripcion: 'Usuario bloqueado por actividad sospechosa',
      detalles: 'Usuario: Carlos Ramírez (carlos@example.com)',
    },
    {
      id: 4,
      fecha: '2025-11-09 16:20:00',
      tipo: 'edicion',
      usuario: 'Admin Principal',
      descripcion: 'Categoría editada',
      detalles: 'Categoría: Alimentos - Cambio en descripción',
    },
    {
      id: 5,
      fecha: '2025-11-09 15:10:00',
      tipo: 'alta',
      usuario: 'Sistema',
      descripcion: 'Nuevo caso publicado',
      detalles: 'Caso #46: Solicitud de ropa para invierno',
    },
    {
      id: 6,
      fecha: '2025-11-09 14:00:00',
      tipo: 'caso_completado',
      usuario: 'Ana Torres',
      descripcion: 'Caso de ayuda completado',
      detalles: 'Caso #44: Entrega de medicamentos',
    },
    {
      id: 7,
      fecha: '2025-11-09 10:30:00',
      tipo: 'eliminacion',
      usuario: 'Admin Principal',
      descripcion: 'Categoría eliminada',
      detalles: 'Categoría: Otros (sin uso)',
    },
    {
      id: 8,
      fecha: '2025-11-08 17:45:00',
      tipo: 'alta',
      usuario: 'Sistema',
      descripcion: 'Verificación INE aprobada',
      detalles: 'Usuario: Pedro Martínez - INE verificada',
    },
    {
      id: 9,
      fecha: '2025-11-08 16:00:00',
      tipo: 'bloqueo',
      usuario: 'Admin Principal',
      descripcion: 'Usuario suspendido temporalmente',
      detalles: 'Usuario: Luis García - Incumplimiento de normas',
    },
    {
      id: 10,
      fecha: '2025-11-08 12:15:00',
      tipo: 'caso_completado',
      usuario: 'Roberto Sánchez',
      descripcion: 'Donación de útiles escolares entregada',
      detalles: 'Caso #43: Apoyo educativo para niños',
    },
  ]);

  const [selectedFilter, setSelectedFilter] = useState<string>('todos');

  // Filtrar logs según el tipo seleccionado
  const filteredLogs = selectedFilter === 'todos'
    ? allLogs
    : allLogs.filter((log) => log.tipo === selectedFilter);

  // Obtener icono y color según el tipo de actividad
  const getActivityStyle = (tipo: AuditLog['tipo']) => {
    switch (tipo) {
      case 'alta':
        return { icon: '✅', color: '#1ABC9C', label: 'Alta' };
      case 'bloqueo':
        return { icon: '🚫', color: '#E74C3C', label: 'Bloqueo' };
      case 'caso_completado':
        return { icon: '🎉', color: '#3498DB', label: 'Caso Completado' };
      case 'edicion':
        return { icon: '✏️', color: '#F39C12', label: 'Edición' };
      case 'eliminacion':
        return { icon: '🗑️', color: '#95A5A6', label: 'Eliminación' };
      default:
        return { icon: '📝', color: '#7F8C8D', label: 'Actividad' };
    }
  };

  // Formatear fecha legible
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

  // Renderizar cada entrada del log
  const renderLogCard = ({ item }: { item: AuditLog }) => {
    const style = getActivityStyle(item.tipo);
    
    return (
      <View style={[localStyles.logCard, { borderLeftColor: style.color }]}>
        <View style={localStyles.logHeader}>
          <View style={[localStyles.iconBadge, { backgroundColor: style.color }]}>
            <Text style={localStyles.iconText}>{style.icon}</Text>
          </View>
          <View style={localStyles.logHeaderInfo}>
            <Text style={localStyles.logType}>{style.label}</Text>
            <Text style={localStyles.logDate}>{formatDate(item.fecha)}</Text>
          </View>
        </View>
        
        <Text style={localStyles.logDescription}>{item.descripcion}</Text>
        
        {item.detalles && (
          <View style={localStyles.detailsBox}>
            <Text style={localStyles.detailsText}>{item.detalles}</Text>
          </View>
        )}
        
        <Text style={localStyles.logUser}>Por: {item.usuario}</Text>
      </View>
    );
  };

  // Botones de filtro
  const FilterButton = ({ label, value }: { label: string; value: string }) => (
    <TouchableOpacity
      style={[
        localStyles.filterButton,
        selectedFilter === value && localStyles.filterButtonActive,
      ]}
      onPress={() => setSelectedFilter(value)}
      activeOpacity={0.7}
    >
      <Text
        style={[
          localStyles.filterButtonText,
          selectedFilter === value && localStyles.filterButtonTextActive,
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

      <Text style={shared.screenTitle}>Historial de Auditoría</Text>

      <View style={localStyles.contentWrapper}>
        {/* Filtros */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={localStyles.filtersContainer}
          contentContainerStyle={localStyles.filtersContent}
        >
          <FilterButton label="Todos" value="todos" />
          <FilterButton label="Altas" value="alta" />
          <FilterButton label="Bloqueos" value="bloqueo" />
          <FilterButton label="Casos Completados" value="caso_completado" />
          <FilterButton label="Ediciones" value="edicion" />
          <FilterButton label="Eliminaciones" value="eliminacion" />
        </ScrollView>

        {/* Contador de resultados */}
        <Text style={localStyles.resultCount}>
          {filteredLogs.length} {filteredLogs.length === 1 ? 'registro' : 'registros'}
        </Text>

        {/* Lista de logs */}
        <FlatList
          data={filteredLogs}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderLogCard}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <Text style={localStyles.emptyText}>
              No hay registros de auditoría para este filtro
            </Text>
          }
        />
      </View>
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
    marginBottom: 15,
  },
  filtersContent: {
    paddingVertical: 10,
  },
  filterButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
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
  resultCount: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 10,
    fontWeight: '500',
  },
  logCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 5,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 20,
  },
  logHeaderInfo: {
    flex: 1,
  },
  logType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 2,
  },
  logDate: {
    fontSize: 12,
    color: '#95A5A6',
  },
  logDescription: {
    fontSize: 15,
    color: '#34495E',
    marginBottom: 8,
    lineHeight: 20,
  },
  detailsBox: {
    backgroundColor: '#F8F9FA',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  detailsText: {
    fontSize: 13,
    color: '#7F8C8D',
    lineHeight: 18,
  },
  logUser: {
    fontSize: 12,
    color: '#95A5A6',
    fontStyle: 'italic',
  },
  emptyText: {
    textAlign: 'center',
    color: '#95A5A6',
    fontSize: 16,
    marginTop: 40,
  },
});
