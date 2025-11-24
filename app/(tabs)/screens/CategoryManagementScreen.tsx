import React, { useState } from 'react';
import {
    Alert,
    FlatList,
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
import type { Category, DrawerNav } from './types';

export default function CategoryManagementScreen({ navigation }: { navigation: DrawerNav }) {

    const [categories, setCategories] = useState<Category[]>([
    { id: 1, nombre: 'Alimentos', descripcion: 'Donaciones de comida y productos básicos', color: '#FF6B6B', icono: '🍎' },
    { id: 2, nombre: 'Ropa', descripcion: 'Prendas de vestir y calzado', color: '#1ABC9C', icono: '👕' },
    { id: 3, nombre: 'Salud', descripcion: 'Medicamentos y servicios médicos', color: '#3498DB', icono: '💊' },
    { id: 4, nombre: 'Educación', descripcion: 'Útiles escolares y apoyo educativo', color: '#F39C12', icono: '📚' },
  ]);

  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState<Partial<Category>>({
    nombre: '',
    descripcion: '',
    color: '#95A5A6',
    icono: '📦',
  });

  // Abrir modal para crear nueva categoría
  const handleCreate = () => {
    setEditingCategory(null);
    setFormData({
      nombre: '',
      descripcion: '',
      color: '#95A5A6',
      icono: '📦',
    });
    setModalVisible(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      nombre: category.nombre,
      descripcion: category.descripcion,
      color: category.color || '#95A5A6',
      icono: category.icono || '📦',
    });
    setModalVisible(true);
  };

  const handleSave = () => {
    if (!formData.nombre || !formData.descripcion) {
      Alert.alert('Error', 'Por favor completa todos los campos requeridos');
      return;
    }

    if (editingCategory) {
      // Actualizar existente
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === editingCategory.id
            ? { ...cat, ...formData } as Category
            : cat
        )
      );
      Alert.alert('Éxito', 'Categoría actualizada correctamente');
    } else {
      const newCategory: Category = {
        id: Date.now(), // ID temporal basado en timestamp
        nombre: formData.nombre!,
        descripcion: formData.descripcion!,
        color: formData.color,
        icono: formData.icono,
      };
      setCategories((prev) => [...prev, newCategory]);
      Alert.alert('Éxito', 'Categoría creada correctamente');
    }

    setModalVisible(false);
  };

  const handleDelete = (category: Category) => {

            setCategories((prev) => prev.filter((cat) => cat.id !== category.id));
            Alert.alert('Éxito', 'Categoría eliminada');
          
  };

  // Renderizar cada tarjeta de categoría
  const renderCategoryCard = ({ item }: { item: Category }) => (
    <View style={[localStyles.categoryCard, { borderLeftColor: item.color || '#95A5A6' }]}>
      <View style={localStyles.categoryHeader}>
        <Text style={localStyles.categoryIcon}>{item.icono || '📦'}</Text>
        <View style={localStyles.categoryInfo}>
          <Text style={localStyles.categoryName}>{item.nombre}</Text>
          <Text style={localStyles.categoryDescription}>{item.descripcion}</Text>
        </View>
      </View>
      <View style={localStyles.categoryActions}>
        <TouchableOpacity onPress={() => handleEdit(item)} style={localStyles.actionBtn}>
          <Text style={localStyles.actionBtnText}>✏️ Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item)} style={localStyles.actionBtn}>
          <Text style={[localStyles.actionBtnText, { color: '#E74C3C' }]}>🗑️ Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={shared.container}>
      {/* Botón del menú lateral */}
      <TouchableOpacity onPress={() => navigation.openDrawer()} style={shared.menuButton}>
        <Text style={shared.menuButtonText}>☰</Text>
      </TouchableOpacity>

      <Text style={shared.screenTitle}>Gestión de Categorías</Text>

      <View style={localStyles.contentWrapper}>
        {/* Botón crear nueva categoría */}
        <CustomButton
          title="➕ Crear Nueva Categoría"
          onPress={handleCreate}
          color="#1ABC9C"
          style={{ marginBottom: 20 }}
        />

        {/* Lista de categorías */}
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderCategoryCard}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <Text style={localStyles.emptyText}>No hay categorías registradas</Text>
          }
        />
      </View>

      {/* Modal para crear/editar categoría */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={localStyles.modalOverlay}>
          <ScrollView contentContainerStyle={localStyles.modalContent}>
            <Text style={shared.editTitle}>
              {editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}
            </Text>

            <Text style={shared.editLabel}>Nombre *</Text>
            <TextInput
              style={shared.input}
              placeholder="Ej: Alimentos"
              value={formData.nombre}
              onChangeText={(text) => setFormData((prev) => ({ ...prev, nombre: text }))}
            />

            <Text style={shared.editLabel}>Descripción *</Text>
            <TextInput
              style={[shared.input, shared.textArea]}
              placeholder="Describe el tipo de ayuda que cubre esta categoría"
              value={formData.descripcion}
              onChangeText={(text) => setFormData((prev) => ({ ...prev, descripcion: text }))}
              multiline
            />

            <Text style={shared.editLabel}>Color (hex)</Text>
            <TextInput
              style={shared.input}
              placeholder="#95A5A6"
              value={formData.color}
              onChangeText={(text) => setFormData((prev) => ({ ...prev, color: text }))}
            />

            <Text style={shared.editLabel}>Icono (emoji)</Text>
            <TextInput
              style={shared.input}
              placeholder="📦"
              value={formData.icono}
              onChangeText={(text) => setFormData((prev) => ({ ...prev, icono: text }))}
            />

            {/* Botones del modal */}
            <View style={localStyles.modalButtons}>
              <CustomButton
                title="Cancelar"
                onPress={() => setModalVisible(false)}
                color="#95A5A6"
                style={{ flex: 1, marginRight: 10 }}
              />
              <CustomButton
                title="Guardar"
                onPress={handleSave}
                color="#1ABC9C"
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
  categoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderLeftWidth: 6,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 14,
    color: '#7F8C8D',
    lineHeight: 18,
  },
  categoryActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginLeft: 10,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3498DB',
  },
  emptyText: {
    textAlign: 'center',
    color: '#95A5A6',
    fontSize: 16,
    marginTop: 40,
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
  modalButtons: {
    flexDirection: 'row',
    marginTop: 20,
  },
});
