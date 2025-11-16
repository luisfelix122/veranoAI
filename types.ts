export enum Role {
  CUSTOMER = 'Cliente/Turista',
  VENDOR = 'Vendedor',
  ADMIN = 'Administrador',
}

export enum ResourceStatus {
  AVAILABLE = 'Disponible',
  RESERVED = 'Reservado',
  IN_USE = 'En Uso',
  CLEANING = 'Limpieza',
  MAINTENANCE = 'Mantenimiento',
  OUT_OF_SERVICE = 'Fuera de Servicio',
}

export interface Ubicacion {
  id: number;
  zona: string;
  direccion: string;
  telefono: string;
  imageUrl: string;
}

export interface User {
  id: string; 
  name: string;
  email: string;
  role: Role;
  // Optional fields for forms
  firstName?: string;
  lastName?: string;
  roleId?: number;
}

export interface Resource {
  id: string;
  name: string;
  type: string | null;
  description: string | null;
  status: ResourceStatus;
  location: string; 
  locationId: number;
  pricePerHour: number;
  imageUrl: string | null;
}

export interface Rental {
  id: string;
  resourceId: string;
  resourceName: string;
  customerId: string;
  customerName: string;
  vendorId?: string;
  startDate: string;
  endDate: string;
  total: number;
  status: 'Reservado' | 'Activo' | 'Completado' | 'Cancelado';
  detailId?: number; // For unique keys
  resource?: { imageUrl?: string | null }; // For enriched views
}

export interface Promotion {
  id: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  condition: string | null;
}

export interface CartItem {
    resource: Resource;
    hours: number;
}