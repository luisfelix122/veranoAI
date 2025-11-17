import { supabase } from './supabaseClient';
import { User, Resource, Rental, Promotion, Role, CartItem, ResourceStatus, Ubicacion } from '../types';

// Custom error class to preserve the original Supabase error object, including the error code.
class SupabaseApiError extends Error {
    public readonly code: string | undefined;
    constructor(public originalError: any) {
        super(originalError.message);
        this.name = 'SupabaseApiError';
        this.code = originalError.code;
    }
}

// Helper to handle Supabase errors
const handleSupabaseError = ({ error, ignoreNotFound = false, ...rest }) => {
    if (error) {
        if (ignoreNotFound && error.code === 'PGRST116') {
             return { data: null, ...rest };
        }
        console.error('Supabase API Error:', error);
        // Throw the custom error to make the error code available in catch blocks.
        throw new SupabaseApiError(error);
    }
    return { ...rest };
};

const mapUbicacion = (u: any): Ubicacion => ({
    id: u.id_ubicacion,
    zona: u.zona,
    direccion: u.direccion,
    telefono: u.telefono,
    imageUrl: u.image_url,
});

const mapResource = (r: any): Resource => ({
    id: r.id_recurso,
    name: r.nombre,
    type: r.tipo,
    description: r.descripcion,
    status: r.estado as ResourceStatus,
    location: r.ubicacion?.zona || 'N/A',
    locationId: r.id_ubicacion,
    pricePerHour: r.tarifa_recurso[0]?.precio_hora || 0,
    imageUrl: r.image_url,
});

const mapRentalDetailToRental = (d: any): Rental => ({
    id: d.alquiler.id_alquiler,
    detailId: d.id_detalle,
    resourceId: d.id_recurso,
    resourceName: d.recurso.nombre,
    customerId: d.alquiler.id_turista,
    customerName: d.alquiler.turista ? `${d.alquiler.turista.nombre} ${d.alquiler.turista.apellido}` : 'N/A',
    vendorId: d.alquiler.id_usuario,
    startDate: d.alquiler.fecha_inicio_alquiler,
    endDate: d.alquiler.fecha_fin_alquiler,
    total: d.subtotal,
    status: d.alquiler.estado,
    resource: d.recurso ? { imageUrl: d.recurso.image_url } : undefined
});

const mapPromotion = (p: any): Promotion => ({
    id: p.id_promocion,
    description: p.descripcion,
    discountType: p.descuento_tipo,
    discountValue: p.descuento_valor,
    condition: p.condicion,
});

const mapUser = (u: any): User => ({
    id: u.id,
    name: `${u.nombres} ${u.apellidos}`,
    email: u.correo,
    role: u.tipo_usuario.nombre as Role,
    // Include raw fields needed for updates
    firstName: u.nombres,
    lastName: u.apellidos,
    roleId: u.id_tipo_usuario,
});


export const api = {
    getUbicaciones: async (): Promise<Ubicacion[]> => {
        const { data, error } = await supabase.from('ubicacion').select('*');
        handleSupabaseError({ error });
        return data ? data.map(mapUbicacion) : [];
    },

    getUsers: async (): Promise<User[]> => {
        const { data, error } = await supabase.from('usuario').select(`
            *,
            tipo_usuario ( nombre )
        `);
        handleSupabaseError({ error });
        return data ? data.map(mapUser) : [];
    },

    getUserRoles: async (): Promise<{id: number, name: string}[]> => {
        const { data, error } = await supabase.from('tipo_usuario').select('id_tipo_usuario, nombre');
        handleSupabaseError({ error });
        return data ? data.map(d => ({id: d.id_tipo_usuario, name: d.nombre })) : [];
    },

    updateUser: async (userId: string, updates: { nombres: string; apellidos: string; correo: string; id_tipo_usuario: number }): Promise<User> => {
        const { data, error } = await supabase
            .from('usuario')
            .update(updates)
            .eq('id', userId)
            .select('*, tipo_usuario(nombre)')
            .single();
        handleSupabaseError({ error });
        return mapUser(data);
    },

    deleteUser: async (userId: string): Promise<void> => {
        const { error } = await supabase.from('usuario').delete().eq('id', userId);
        handleSupabaseError({ error });
    },
    
    getResources: async (): Promise<Resource[]> => {
        const { data, error } = await supabase
            .from('recurso')
            .select(`
                *,
                ubicacion ( zona ),
                tarifa_recurso ( precio_hora )
            `)
            .or(`fecha_fin.is.null,fecha_fin.gte.${new Date().toISOString()}`, { foreignTable: 'tarifa_recurso' })
            .limit(1, { foreignTable: 'tarifa_recurso' });

        handleSupabaseError({ error });
        return data ? data.map(mapResource) : [];
    },

    createResource: async (resourceData: Omit<Resource, 'id' | 'location'>): Promise<Resource> => {
        const resourceToInsert = {
            nombre: resourceData.name,
            tipo: resourceData.type,
            descripcion: resourceData.description,
            estado: resourceData.status,
            id_ubicacion: resourceData.locationId,
            image_url: resourceData.imageUrl,
        };

        const { data: newResource, error: resourceError } = await supabase
            .from('recurso')
            .insert(resourceToInsert)
            .select('id_recurso')
            .single();

        handleSupabaseError({ error: resourceError });
        if (!newResource) throw new Error("Failed to create resource.");

        const { error: tariffError } = await supabase
            .from('tarifa_recurso')
            .insert({
                id_recurso: newResource.id_recurso,
                precio_hora: resourceData.pricePerHour,
                fecha_inicio: new Date().toISOString(),
            });
        
        handleSupabaseError({ error: tariffError });

        const { data: refetchedResource, error: refetchError } = await supabase
            .from('recurso')
            .select('*, ubicacion(zona), tarifa_recurso(precio_hora)')
            .eq('id_recurso', newResource.id_recurso)
            .or(`fecha_fin.is.null,fecha_fin.gte.${new Date().toISOString()}`, { foreignTable: 'tarifa_recurso' })
            .limit(1, { foreignTable: 'tarifa_recurso' })
            .single();

        handleSupabaseError({ error: refetchError });
        return mapResource(refetchedResource);
    },

    updateResource: async (resourceId: string, resourceData: Partial<Resource>): Promise<Resource> => {
        const resourceToUpdate = {
            nombre: resourceData.name,
            tipo: resourceData.type,
            descripcion: resourceData.description,
            estado: resourceData.status,
            id_ubicacion: resourceData.locationId,
            image_url: resourceData.imageUrl,
        };

        Object.keys(resourceToUpdate).forEach(key => resourceToUpdate[key] === undefined && delete resourceToUpdate[key]);
        
        if (Object.keys(resourceToUpdate).length > 0) {
            const { error } = await supabase
                .from('recurso')
                .update(resourceToUpdate)
                .eq('id_recurso', resourceId)
                .select()
                .single();
            handleSupabaseError({ error });
        }

        if (resourceData.pricePerHour !== undefined) {
             const { error: tariffError } = await supabase
                .from('tarifa_recurso')
                .update({ precio_hora: resourceData.pricePerHour })
                .eq('id_recurso', resourceId)
                .select()
                .single();
            handleSupabaseError({ error: tariffError });
        }
        
        const { data: refetchedResource, error: refetchError } = await supabase
            .from('recurso')
            .select('*, ubicacion(zona), tarifa_recurso(precio_hora)')
            .eq('id_recurso', resourceId)
            .or(`fecha_fin.is.null,fecha_fin.gte.${new Date().toISOString()}`, { foreignTable: 'tarifa_recurso' })
            .limit(1, { foreignTable: 'tarifa_recurso' })
            .single();

        handleSupabaseError({ error: refetchError });
        return mapResource(refetchedResource);
    },

    deleteResource: async (resourceId: string): Promise<void> => {
        const { error: tariffError } = await supabase
            .from('tarifa_recurso')
            .delete()
            .eq('id_recurso', resourceId);
        handleSupabaseError({ error: tariffError, ignoreNotFound: true });
        
        const { error: resourceError } = await supabase
            .from('recurso')
            .delete()
            .eq('id_recurso', resourceId);
        handleSupabaseError({ error: resourceError });
    },


    getRentals: async (): Promise<Rental[]> => {
        const { data, error } = await supabase
            .from('detalle_alquiler')
            .select(`
                *,
                recurso ( nombre ),
                alquiler ( *, turista ( nombre, apellido ) )
            `);
        handleSupabaseError({ error });
        return data ? data.map(mapRentalDetailToRental) : [];
    },
    
    getPromotions: async (): Promise<Promotion[]> => {
        const { data, error } = await supabase.from('promocion').select('*');
        handleSupabaseError({ error });
        return data ? data.map(mapPromotion) : [];
    },

    createPromotion: async (promoData: Omit<Promotion, 'id'>): Promise<Promotion> => {
        const { data, error } = await supabase.from('promocion').insert({
            descripcion: promoData.description,
            descuento_tipo: promoData.discountType,
            descuento_valor: promoData.discountValue,
            condicion: promoData.condition,
            fecha_inicio: new Date().toISOString().split('T')[0],
        }).select().single();
        handleSupabaseError({ error });
        return mapPromotion(data);
    },

    updatePromotion: async (promoId: string, promoData: Partial<Promotion>): Promise<Promotion> => {
        const promoToUpdate = {
            descripcion: promoData.description,
            descuento_tipo: promoData.discountType,
            descuento_valor: promoData.discountValue,
            condicion: promoData.condition,
        };
        Object.keys(promoToUpdate).forEach(key => promoToUpdate[key] === undefined && delete promoToUpdate[key]);

        if (Object.keys(promoToUpdate).length > 0) {
            const { data, error } = await supabase
                .from('promocion')
                .update(promoToUpdate)
                .eq('id_promocion', promoId)
                .select()
                .single();
            handleSupabaseError({ error });
            return mapPromotion(data);
        }
        // If no updates, fetch and return the existing one to satisfy return type
        const { data, error } = await supabase.from('promocion').select().eq('id_promocion', promoId).single();
        handleSupabaseError({ error });
        return mapPromotion(data);
    },

    deletePromotion: async (promoId: string): Promise<void> => {
        const { error } = await supabase.from('promocion').delete().eq('id_promocion', promoId);
        handleSupabaseError({ error });
    },

    getRentalsByCustomer: async (customerId: string): Promise<Rental[]> => {
        const { data: turistaData } = await supabase
            .from('turista')
            .select('id_turista')
            .eq('auth_user_id', customerId)
            .single();
        
        if (!turistaData) return [];
        const turistaId = turistaData.id_turista;

        const { data, error } = await supabase
            .from('detalle_alquiler')
            .select(`
                *,
                recurso ( nombre, image_url ),
                alquiler!inner ( *, turista ( nombre, apellido ) )
            `)
            .eq('alquiler.id_turista', turistaId);

        handleSupabaseError({ error });
        return data ? data.map(mapRentalDetailToRental) : [];
    },
    
    getRentalsByVendor: async (vendorId: string): Promise<Rental[]> => {
        const { data, error } = await supabase
            .from('detalle_alquiler')
            .select(`
                *,
                recurso ( nombre ),
                alquiler!inner ( *, turista ( nombre, apellido ) )
            `)
            .eq('alquiler.id_usuario', vendorId);
        
        handleSupabaseError({ error });
        return data ? data.map(mapRentalDetailToRental) : [];
    },

    createRentals: async (items: CartItem[], user: User): Promise<void> => {
        if (!user) throw new Error('Usuario no autenticado.');
    
        const { data: turista } = await supabase
            .from('turista')
            .select('id_turista')
            .eq('auth_user_id', user.id)
            .single();

        let turistaId = turista?.id_turista;

        if (!turistaId) {
            const nameParts = user.name.split(' ');
            const nombres = nameParts.slice(0, -1).join(' ') || nameParts[0];
            const apellidos = nameParts.length > 1 ? nameParts.slice(-1).join(' ') : '';

            const { data: newTurista, error: createError } = await supabase
                .from('turista')
                .insert({
                    auth_user_id: user.id,
                    nombre: nombres,
                    apellido: apellidos,
                    correo: user.email,
                })
                .select('id_turista')
                .single();
            
            handleSupabaseError({ error: createError });
            if (!newTurista) throw new Error('No se pudo crear el perfil de turista.');
            turistaId = newTurista.id_turista;
        }

        const startDate = new Date();
        const maxHours = Math.max(...items.map(i => i.hours), 1);
        const endDate = new Date(startDate.getTime() + maxHours * 60 * 60 * 1000);
        const total = items.reduce((sum, item) => sum + item.resource.pricePerHour * item.hours, 0);

        const { data: rentalHeader, error: rentalHeaderError } = await supabase
            .from('alquiler')
            .insert({
                id_turista: turistaId,
                id_usuario: null,
                fecha_inicio_alquiler: startDate.toISOString(),
                fecha_fin_alquiler: endDate.toISOString(),
                total: total,
                estado: 'Reservado',
            })
            .select('id_alquiler')
            .single();

        handleSupabaseError({ error: rentalHeaderError });
        if (!rentalHeader) throw new Error('No se pudo crear el registro de alquiler.');
        const rentalId = rentalHeader.id_alquiler;

        const rentalDetails = items.map(item => ({
            id_alquiler: rentalId,
            id_recurso: item.resource.id,
            horas: item.hours,
            tarifa_aplicada: item.resource.pricePerHour,
            subtotal: item.resource.pricePerHour * item.hours,
        }));

        const { error: detailError } = await supabase.from('detalle_alquiler').insert(rentalDetails);
        handleSupabaseError({ error: detailError });

        for (const item of items) {
            const { error: resourceError } = await supabase
                .from('recurso')
                .update({ estado: ResourceStatus.RESERVED })
                .eq('id_recurso', item.resource.id);
            handleSupabaseError({ error: resourceError });
        }
    },
};