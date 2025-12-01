import type { DrawerNavigationProp } from '@react-navigation/drawer';
import type { ParamListBase } from '@react-navigation/native';
import type { StyleProp, ViewStyle } from 'react-native';

export type User = {
  id: number;
  name: string;
  email: string;
  status: string;
};

export type Caso = {
  id: number;
  donante: string;
  titulo: string;
  descripcion: string;
  fecha: string;
};

export type CustomButtonProps = {
  title: string;
  onPress?: () => void;
  color?: string;
  isOutline?: boolean;
  style?: StyleProp<ViewStyle>;
};

export type DrawerNav = DrawerNavigationProp<ParamListBase>;

export type PendingUser = {
  id: string;
  nombre: string;
  apellido?: string;
  email: string;
  telefono?: string;
  rol?: string;
  ineUrl: string;
  ineString: string;
  estado: string;
};

export type Category = {
  id: number;
  nombre: string;
  descripcion: string;
  color?: string;
  icono?: string;
};

export interface AuditLog {
  id: string;
  fecha: string;
  tipo: 'alta' | 'bloqueo' | 'caso_completado' | 'edicion' | 'eliminacion';
  usuario: string;
  descripcion: string;
  detalles?: string;
  adminUid?: string; // Nuevo campo para relacionar con el admin
}

export type CaseWithEvidence = {
  id: string;
  casoId: number;
  titulo: string;
  descripcion: string;
  categoria: string;
  solicitante: string;
  donante: string;
  evidencias: string[];
  fechaSubida: string;
  estado: 'pendiente' | 'aprobado' | 'rechazado';
  comentarioAdmin?: string;
  montoRecaudado?: number;
  urlFoto?: string;
  creadorUid?: string;
};

export type Report = {
  id: number;
  casoId: number;
  casoTitulo: string;
  reportadoPor: string;
  reportadoContra: string;
  motivo: 'fraude' | 'informacion_falsa' | 'contenido_inapropiado' | 'otro';
  descripcion: string;
  evidencias?: string[];
  fecha: string;
  estado: 'pendiente' | 'en_revision' | 'resuelto' | 'rechazado';
  resolucionAdmin?: string;
  accionTomada?: string;
};
