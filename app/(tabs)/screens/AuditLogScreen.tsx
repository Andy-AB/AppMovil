import { useAuth } from '@/contexts/AuthContext';
import appFirebase from '@/hooks/credenciales';
import { collection, getDocs, getFirestore, orderBy, query, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { styles as shared } from './styles';
import type { AuditLog, DrawerNav } from './types';

const db = getFirestore(appFirebase);

export default function AuditLogScreen({ navigation }: { navigation: DrawerNav }) {
  const { user } = useAuth(); // Usuario actual para filtrar sus propios logs
  const [allLogs, setAllLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<string>('todos');
  const [vistaActiva, setVistaActiva] = useState<'todos' | 'mios'>('todos');

  // Cargar logs desde Firebase
  useEffect(() => {
    cargarAuditLogs();
  }, []);

  const cargarAuditLogs = async () => {
    try {
      console.log('🔵 [AUDIT] Cargando todos los logs...');
      setLoading(true);
      setVistaActiva('todos');
      const auditRef = collection(db, 'audit_logs');
      
      // Query ordenado por fecha descendente
      const q = query(
        auditRef,
        orderBy('fecha', 'desc')
      );

      const querySnapshot = await getDocs(q);
      
      const logs: AuditLog[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        
        // Convertir Timestamp de Firebase a string
        const fecha = data.fecha?.toDate 
          ? data.fecha.toDate().toISOString() 
          : new Date().toISOString();

        logs.push({
          id: doc.id,
          fecha,
          tipo: mapAccionToTipo(data.accion),
          usuario: data.adminNombre || 'Sistema',
          descripcion: data.accion || 'Actividad',
          detalles: data.detalles || '',
          adminUid: data.adminUid,
        });
      });

      console.log(`✅ [AUDIT] ${logs.length} logs cargados (todos)`);
      setAllLogs(logs);
    } catch (error) {
      console.error('❌ [AUDIT] Error al cargar audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  // Mapear las acciones de Firebase a los tipos de la UI
  const mapAccionToTipo = (accion: string): AuditLog['tipo'] => {
    if (!accion) return 'alta';
    
    const accionLower = accion.toLowerCase();
    
    if (accionLower.includes('alta') || accionLower.includes('aprobación')) {
      return 'alta';
    }
    if (accionLower.includes('rechazo') || accionLower.includes('rechaz')) {
      return 'bloqueo';
    }
    if (accionLower.includes('completado') || accionLower.includes('finalizado')) {
      return 'caso_completado';
    }
    if (accionLower.includes('edición') || accionLower.includes('edit')) {
      return 'edicion';
    }
    if (accionLower.includes('eliminación') || accionLower.includes('elimina')) {
      return 'eliminacion';
    }
    
    return 'alta'; // Por defecto
  };

  // Filtrar logs del administrador actual
  const cargarMisLogs = async () => {
    if (!user?.uid) {
      console.log('⚠️ [AUDIT] No hay usuario autenticado');
      return;
    }
    
    try {
      console.log('🔵 [AUDIT] Cargando logs del usuario:', user.uid);
      setLoading(true);
      setVistaActiva('mios');
      const auditRef = collection(db, 'audit_logs');
      
      const q = query(
        auditRef,
        where('adminUid', '==', user.uid),
        orderBy('fecha', 'desc')
      );

      const querySnapshot = await getDocs(q);
      
      const logs: AuditLog[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        console.log('📋 [AUDIT] Log encontrado:', {
          id: doc.id,
          adminUid: data.adminUid,
          accion: data.accion
        });
        
        const fecha = data.fecha?.toDate 
          ? data.fecha.toDate().toISOString() 
          : new Date().toISOString();

        logs.push({
          id: doc.id,
          fecha,
          tipo: mapAccionToTipo(data.accion),
          usuario: data.adminNombre || 'Sistema',
          descripcion: data.accion || 'Actividad',
          detalles: data.detalles || '',
          adminUid: data.adminUid,
        });
      });

      console.log(`✅ [AUDIT] ${logs.length} logs cargados (mis logs)`);
      setAllLogs(logs);
    } catch (error) {
      console.error('❌ [AUDIT] Error al cargar mis logs:', error);
    } finally {
      setLoading(false);
    }
  };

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
        return { icon: '🚫', color: '#E74C3C', label: 'Rechazo' };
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

      {loading ? (
        <View style={localStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#3498DB" />
          <Text style={localStyles.loadingText}>Cargando historial...</Text>
        </View>
      ) : (
        <View style={localStyles.contentWrapper}>
          {/* Botones de vista */}
          <View style={localStyles.viewButtonsContainer}>
            <TouchableOpacity
              style={[
                localStyles.viewButton,
                vistaActiva === 'todos' && localStyles.viewButtonActive
              ]}
              onPress={cargarAuditLogs}
              activeOpacity={0.7}
            >
              <Text style={[
                localStyles.viewButtonText,
                vistaActiva === 'todos' && localStyles.viewButtonTextActive
              ]}>
                🌐 Todos los Logs
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                localStyles.viewButton,
                vistaActiva === 'mios' && localStyles.viewButtonActive
              ]}
              onPress={cargarMisLogs}
              activeOpacity={0.7}
              disabled={!user}
            >
              <Text style={[
                localStyles.viewButtonText,
                vistaActiva === 'mios' && localStyles.viewButtonTextActive,
                !user && { opacity: 0.5 }
              ]}>
                👤 Mis Logs
              </Text>
            </TouchableOpacity>
          </View>

          {/* Indicador de vista activa */}
          {user && vistaActiva === 'mios' && (
            <View style={localStyles.infoBox}>
              <Text style={localStyles.infoText}>
                📌 Mostrando solo logs de: {user.nombre} {user.apellidos}
              </Text>
            </View>
          )}

          {/* Filtros */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={localStyles.filtersContainer}
            contentContainerStyle={localStyles.filtersContent}
          >
            <FilterButton label="Todos" value="todos" />
            <FilterButton label="Altas" value="alta" />
            <FilterButton label="Rechazos" value="bloqueo" />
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
      )}
    </View>
  );
}

const localStyles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#7F8C8D',
  },
  contentWrapper: {
    flex: 1,
    paddingHorizontal: 20,
  },
  viewButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    gap: 10,
  },
  viewButton: {
    flex: 1,
    backgroundColor: '#ECF0F1',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderWidth: 2,
    borderColor: '#BDC3C7',
  },
  viewButtonActive: {
    backgroundColor: '#3498DB',
    borderColor: '#3498DB',
  },
  viewButtonText: {
    color: '#7F8C8D',
    fontSize: 14,
    fontWeight: '600',
  },
  viewButtonTextActive: {
    color: '#FFFFFF',
  },
  infoBox: {
    backgroundColor: '#E8F5E9',
    borderLeftWidth: 4,
    borderLeftColor: '#27AE60',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  infoText: {
    color: '#27AE60',
    fontSize: 13,
    fontWeight: '500',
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