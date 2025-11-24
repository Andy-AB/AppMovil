import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  color: string;
  isOutline?: boolean;
  disabled?: boolean; // ✅ Agregar esta propiedad
  style?: object;
}

export const CustomButton: React.FC<CustomButtonProps> = ({ 
  title, 
  onPress, 
  color, 
  isOutline = false,
  disabled = false, // ✅ Valor por defecto
  style = {}
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        isOutline ? { backgroundColor: 'transparent', borderColor: color, borderWidth: 2 } : { backgroundColor: color },
        disabled && styles.buttonDisabled // ✅ Estilo cuando está deshabilitado
      ]}
      onPress={onPress}
      disabled={disabled} // ✅ Pasar la prop al TouchableOpacity
      activeOpacity={disabled ? 1 : 0.7} // ✅ Sin efecto visual si está deshabilitado
    >
      <Text style={[
        styles.buttonText,
        isOutline && { color },
        disabled && styles.buttonTextDisabled // ✅ Texto deshabilitado
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.5, // ✅ Estilo visual para botón deshabilitado
  },
  buttonTextDisabled: {
    opacity: 0.7, // ✅ Texto más tenue cuando está deshabilitado
  },
});
