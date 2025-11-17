import React, { useState, useEffect } from 'react';
import { Resource, ResourceStatus, Ubicacion } from '../../../types';
import { api } from '../../../services/api';

type FormValues = {
  id?: string;
  name: string;
  type: string | null;
  description: string | null;
  status: ResourceStatus;
  locationId: number;
  pricePerHour: string; // Handle as string for better UX
  imageUrl: string | null;
};

const ResourceFormModal: React.FC<{
    resource: Partial<Resource> | null;
    locations: Ubicacion[];
    onSave: (resource: Partial<Resource>) => void;
    onClose: () => void;
    isSaving: boolean;
}> = ({ resource, locations, onSave, onClose, isSaving }) => {
    
    const getInitialFormState = (): FormValues => ({
        name: resource?.name || '',
        type: resource?.type || null,
        description: resource?.description || null,
        status: resource?.status || ResourceStatus.AVAILABLE,
        locationId: resource?.locationId || locations[0]?.id,
        pricePerHour: resource?.pricePerHour?.toString() || '0',
        imageUrl: resource?.imageUrl || null,
        id: resource?.id,
    });

    const [formValues, setFormValues] = useState<FormValues>(getInitialFormState());

    useEffect(() => {
        setFormValues(getInitialFormState());
    }, [resource]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormValues(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const dataToSave: Partial<Resource> = {
            ...formValues,
            type: formValues.type === '' ? null : formValues.type,
            description: formValues.description === '' ? null : formValues.description,
            imageUrl: formValues.imageUrl === '' ? null : formValues.imageUrl,
            pricePerHour: Number(formValues.pricePerHour) || 0,
            locationId: Number(formValues.locationId),
        };
        onSave(dataToSave);
    };

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full relative animate-fade-in-up">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <form onSubmit={handleSubmit} className="p-6">
                    <h2 className="text-xl font-bold mb-4">{resource?.id ? 'Editar' : 'Añadir'} Recurso</h2>
                    <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2">
                        <input type="text" name="name" value={formValues.name} onChange={handleChange} placeholder="Nombre" className="w-full p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" required />
                        <input type="text" name="type" value={formValues.type || ''} onChange={handleChange} placeholder="Tipo (ej. Cuatrimoto, Moto Acuática)" className="w-full p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" />
                        <textarea name="description" value={formValues.description || ''} onChange={handleChange} placeholder="Descripción" className="w-full p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" rows={3}></textarea>
                        <input type="text" name="imageUrl" value={formValues.imageUrl || ''} onChange={handleChange} placeholder="URL de la Imagen" className="w-full p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" />
                        <input type="text" inputMode="decimal" name="pricePerHour" value={formValues.pricePerHour} onChange={handleChange} placeholder="Precio por Hora" className="w-full p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" required />
                        <select name="locationId" value={formValues.locationId} onChange={handleChange} className="w-full p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" required>
                             {locations.map(loc => (
                                <option key={loc.id} value={loc.id}>{loc.zona}</option>
                            ))}
                        </select>
                         <select name="status" value={formValues.status} onChange={handleChange} className="w-full p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" required>
                             {Object.values(ResourceStatus).map(status => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>
                    </div>
                    <div className="mt-6 flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="bg-gray-200 text-gray-700 font-bold py-2 px-4 rounded-lg">Cancelar</button>
                        <button type="submit" className="bg-primary text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-400" disabled={isSaving}>
                            {isSaving ? 'Guardando...' : 'Guardar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const ResourceManagement: React.FC = () => {
    const [resources, setResources] = useState<Resource[]>([]);
    const [locations, setLocations] = useState<Ubicacion[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingResource, setEditingResource] = useState<Partial<Resource> | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchInitialData = async () => {
            setLoading(true);
            try {
                const [resourceData, locationData] = await Promise.all([api.getResources(), api.getUbicaciones()]);
                setResources(resourceData);
                setLocations(locationData);
            } catch (error) {
                console.error(error);
                alert('Error al cargar datos de recursos.');
            } finally {
                setLoading(false);
            }
        };
        fetchInitialData();
    }, []);

    const handleAdd = () => {
        setEditingResource({});
        setIsModalOpen(true);
    };

    const handleEdit = (resource: Resource) => {
        setEditingResource(resource);
        setIsModalOpen(true);
    };

    const handleDelete = async (resourceId: string) => {
        if (window.confirm('¿Está seguro de que desea eliminar este recurso? Esta acción es irreversible.')) {
            try {
                await api.deleteResource(resourceId);
                setResources(prev => prev.filter(r => r.id !== resourceId));
            } catch (error: any) {
                if (error.code === '23503') {
                    alert('Error: No se puede eliminar el recurso porque está asociado a uno o más alquileres existentes. Por favor, resuelva estas dependencias antes de intentar eliminarlo de nuevo.');
                } else {
                    alert('Error al eliminar el recurso: ' + error.message);
                }
            }
        }
    };

    const handleSave = async (resource: Partial<Resource>) => {
        setIsSaving(true);
        try {
            if (resource.id) {
                const updatedResource = await api.updateResource(resource.id, resource);
                setResources(prev => prev.map(r => r.id === updatedResource.id ? updatedResource : r));
            } else {
                const newResource = await api.createResource(resource as any);
                setResources(prev => [...prev, newResource]);
            }
            setIsModalOpen(false);
            setEditingResource(null);
        } catch (error: any) {
            alert('Error al guardar el recurso: ' + error.message);
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) return <p>Cargando recursos...</p>;

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Gestión de Recursos</h3>
                <button onClick={handleAdd} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
                    Añadir Recurso
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-neutral">
                    <thead className="bg-neutral-light">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ubicación</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Precio/Hora</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-neutral">
                        {resources.map(resource => (
                            <tr key={resource.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{resource.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{resource.location}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">S/. {resource.pricePerHour.toFixed(2)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{resource.status}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                     <button onClick={() => handleEdit(resource)} className="text-indigo-600 hover:text-indigo-900 p-1">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                                    </button>
                                    <button onClick={() => handleDelete(resource.id)} className="text-red-600 hover:text-red-900 p-1">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
             {isModalOpen && <ResourceFormModal resource={editingResource} locations={locations} onSave={handleSave} onClose={() => setIsModalOpen(false)} isSaving={isSaving} />}
        </div>
    );
};

export default ResourceManagement;