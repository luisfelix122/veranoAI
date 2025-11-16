import React, { useState, useEffect } from 'react';
import ResourceSection from './ResourceList';
import { Resource, Ubicacion } from '../types';
import { api } from '../services/api';

interface HomePageProps {
    onReserveClick: (resource: Resource) => void;
}

const SedeCard: React.FC<{ sede: Ubicacion }> = ({ sede }) => (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-transform duration-300">
        <img src={sede.imageUrl} alt={sede.zona} className="w-full h-64 object-cover" />
        <div className="p-6">
            <h3 className="text-2xl font-bold text-primary mb-2">{sede.zona}</h3>
             <p className="text-gray-600 mb-4 h-24">
                {sede.zona === 'Costa' 
                    ? 'Disfruta de la brisa marina y las playas. Perfecto para alquilar motos acuáticas, cuatrimotos para la arena y equipos de playa.' 
                    : 'Explora montañas, ríos y senderos. Ideal para bicicletas de montaña, cuatrimotos 4x4 y equipos de campamento.'}
            </p>
            <div className="text-sm text-gray-700 space-y-2">
                <p className="flex items-center"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-primary" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg> {sede.direccion}</p>
                <p className="flex items-center"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-primary" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg> {sede.telefono}</p>
            </div>
        </div>
    </div>
);


const HomePage: React.FC<HomePageProps> = ({ onReserveClick }) => {
    const [sedes, setSedes] = useState<Ubicacion[]>([]);
    const [loadingSedes, setLoadingSedes] = useState(true);

    useEffect(() => {
        const fetchSedes = async () => {
            setLoadingSedes(true);
            try {
                const data = await api.getUbicaciones();
                setSedes(data);
            } catch (error) {
                console.error("Failed to fetch sedes:", error);
            } finally {
                setLoadingSedes(false);
            }
        };
        fetchSedes();
    }, []);

    return (
        <div>
            {/* Hero Section */}
            <section id="inicio" className="relative h-[60vh] min-h-[400px] bg-cover bg-center text-white flex items-center justify-center scroll-mt-20" style={{backgroundImage: "url('https://images.unsplash.com/photo-1532974297617-c0f05fe48bff?q=80&w=2070&auto=format&fit=crop')"}}>
                <div className="absolute inset-0 bg-black opacity-40"></div>
                <div className="relative text-center z-10 px-4">
                    <h1 className="text-4xl md:text-6xl font-extrabold mb-4 drop-shadow-lg">Tu Aventura de Verano Comienza Aquí</h1>
                    <p className="text-lg md:text-xl max-w-2xl mx-auto drop-shadow-md">Alquiler de vehículos y equipos turísticos por horas. Flexible, rápido y seguro.</p>
                </div>
            </section>

            <ResourceSection onReserveClick={onReserveClick} />

            {/* Sedes Section */}
            <section id="sedes" className="py-16 md:py-24 bg-neutral-light scroll-mt-20">
                <div className="container mx-auto px-4 md:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-extrabold text-neutral-dark">Nuestras Sedes</h2>
                        <p className="mt-4 text-lg text-gray-600">Dos ubicaciones pensadas para tu máxima diversión.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                        {loadingSedes ? (
                            <p className="text-center md:col-span-2">Cargando sedes...</p>
                        ) : (
                            sedes.map(sede => <SedeCard key={sede.id} sede={sede} />)
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
