import React, { useState, useEffect, useMemo } from 'react';
import { Resource, Ubicacion, ResourceStatus } from '../types';
import { api } from '../services/api';
import ResourceCard from './ResourceCard';

interface ResourceSectionProps {
  onReserveClick: (resource: Resource) => void;
  isEmbedded?: boolean;
}

const ResourceSection: React.FC<ResourceSectionProps> = ({ onReserveClick, isEmbedded = false }) => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [locations, setLocations] = useState<Ubicacion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  
  const resourceTypes = useMemo(() => {
    const types = new Set(resources.map(r => r.type).filter(Boolean));
    // FIX: Removed incorrect type assertion. `Array.from()` correctly converts a Set<string> to a string[].
    return Array.from(types);
  }, [resources]);

  useEffect(() => {
    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            const [resourceData, locationData] = await Promise.all([
                api.getResources(),
                api.getUbicaciones()
            ]);
            setResources(resourceData);
            setLocations(locationData);
        } catch (err: any) {
            console.error("Failed to fetch data:", err);
            setError(err.message || "No se pudieron cargar los datos. Por favor, intente de nuevo más tarde.");
        } finally {
            setLoading(false);
        }
    };
    fetchData();
  }, []);

  const filteredResources = useMemo(() => {
    return resources.filter(resource => {
      const locationMatch = locationFilter === 'all' || resource.location === locationFilter;
      const typeMatch = typeFilter === 'all' || resource.type === typeFilter;
      return locationMatch && typeMatch;
    });
  }, [resources, locationFilter, typeFilter]);
  
  if (loading) {
    return <div className="text-center p-10 font-semibold">Cargando recursos...</div>;
  }
  
  if (error) {
    return <div className="text-center p-10 font-semibold text-red-600 bg-red-50 rounded-lg">{error}</div>;
  }

  const content = (
    <>
      <div className="text-center mb-12">
        <h2 className="text-4xl font-extrabold text-neutral-dark">Nuestros Recursos de Verano</h2>
        <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">Encuentra el equipo perfecto para tu próxima aventura en la costa o el campo.</p>
      </div>
      
      <div className="bg-white p-4 rounded-xl shadow-lg mb-10 flex flex-col md:flex-row gap-4 items-center justify-center border">
        <div className="w-full md:w-auto">
          <label className="text-sm font-semibold text-gray-600 mb-1 block">Sede</label>
          <select onChange={(e) => setLocationFilter(e.target.value)} value={locationFilter} className="p-2 border rounded-md w-full md:w-48 bg-gray-50">
            <option value="all">Todas las Sedes</option>
            {locations.map(loc => (
                <option key={loc.id} value={loc.zona}>{loc.zona}</option>
            ))}
          </select>
        </div>
        <div className="w-full md:w-auto">
          <label className="text-sm font-semibold text-gray-600 mb-1 block">Tipo de Recurso</label>
          <select onChange={(e) => setTypeFilter(e.target.value)} value={typeFilter} className="p-2 border rounded-md w-full md:w-48 bg-gray-50">
            <option value="all">Todos los Recursos</option>
            {resourceTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
        <div className="w-full md:w-auto">
           <label className="text-sm font-semibold text-gray-600 mb-1 block">Fecha</label>
           <input type="date" defaultValue={new Date().toISOString().split('T')[0]} className="p-2 border rounded-md w-full md:w-48 bg-gray-50" />
        </div>
         <div className="w-full md:w-auto self-end">
          <button className="bg-primary text-white font-bold py-2 px-8 rounded-lg hover:bg-primary-dark transition duration-300 w-full h-[42px] flex items-center justify-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" /></svg>
            <span>Buscar</span>
          </button>
         </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {resources.length === 0 ? (
          <div className="col-span-full text-center text-gray-500 py-10 bg-neutral rounded-lg">
              <h3 className="text-xl font-semibold text-neutral-dark">No hay recursos disponibles</h3>
              <p className="mt-2 max-w-xl mx-auto">Parece que no hay productos para mostrar en este momento. Esto puede deberse a que no se han agregado a la base de datos o a un problema de configuración.</p>
          </div>
        ) : filteredResources.length > 0 ? (
            filteredResources.map(resource => (
                <ResourceCard key={resource.id} resource={resource} onReserveClick={onReserveClick} />
            ))
        ) : (
            <p className="col-span-full text-center text-gray-500 py-10">No se encontraron recursos con los filtros seleccionados.</p>
        )}
      </div>
    </>
  );

  if (isEmbedded) {
    return content;
  }

  return (
    <div id="recursos" className="py-16 md:py-24 bg-white scroll-mt-20">
      <div className="container mx-auto px-4 md:px-8">{content}</div>
    </div>
  );
};

export default ResourceSection;