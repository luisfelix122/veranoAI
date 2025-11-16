import React, { useState, useEffect, useMemo } from 'react';
import { User, Rental, Resource } from '../../types';
import { api } from '../../services/api';
import ResourceSection from '../ResourceList';

interface CustomerDashboardProps {
  user: User;
  onReserveClick: (resource: Resource) => void;
  initialView?: ActiveView;
}

export type ActiveView = 'explorar' | 'reservas' | 'perfil' | 'notificaciones' | 'configuracion';

const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ user, onReserveClick, initialView = 'explorar' }) => {
    const [activeView, setActiveView] = useState<ActiveView>(initialView);

    useEffect(() => {
        setActiveView(initialView);
    }, [initialView]);
    
    const SidebarButton = ({ view, label, icon }: { view: ActiveView, label: string, icon: React.ReactNode }) => (
        <button
            onClick={() => setActiveView(view)}
            className={`flex items-center space-x-3 w-full text-left px-4 py-3 rounded-lg transition-colors duration-200 ${
                activeView === view
                    ? 'bg-primary text-white shadow'
                    : 'text-gray-600 hover:bg-neutral hover:text-neutral-dark'
            }`}
        >
            {icon}
            <span className="font-semibold">{label}</span>
        </button>
    );

    const renderContent = () => {
        switch (activeView) {
            case 'explorar':
                return <ResourceSection onReserveClick={onReserveClick} isEmbedded={true} />;
            case 'reservas':
                return <ReservationsView user={user} />;
            case 'perfil':
                return <ProfileView user={user} />;
            case 'notificaciones':
                return <PlaceholderView title="Notificaciones" message="No tienes notificaciones nuevas."/>;
            case 'configuracion':
                return <PlaceholderView title="Configuración" message="Aquí podrás gestionar la configuración de tu cuenta."/>;
            default:
                return null;
        }
    };

    return (
        <div className="container mx-auto p-4 md:p-8">
            <div className="md:flex md:space-x-8">
                <aside className="md:w-1/4 lg:w-1/5 mb-8 md:mb-0">
                    <div className="bg-white p-4 rounded-xl shadow-md space-y-2">
                         <SidebarButton view="explorar" label="Reservar Nuevo" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" /></svg>} />
                         <SidebarButton view="reservas" label="Mis Reservas" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>} />
                         <SidebarButton view="perfil" label="Mi Perfil" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>} />
                         <SidebarButton view="notificaciones" label="Notificaciones" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" /></svg>} />
                         <SidebarButton view="configuracion" label="Configuración" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01-.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" /></svg>} />
                    </div>
                </aside>
                <main className="md:w-3/4 lg:w-4/5">
                   {renderContent()}
                </main>
            </div>
        </div>
    );
};

const ReservationsView: React.FC<{user: User}> = ({ user }) => {
    const [rentals, setRentals] = useState<Rental[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const rentalData = await api.getRentalsByCustomer(user.id);
                setRentals(rentalData.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()));
            } catch (error) {
                console.error("Failed to fetch data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user.id]);

    const upcomingRentals = rentals.filter(r => r.status === 'Reservado' || r.status === 'Activo');
    const pastRentals = rentals.filter(r => r.status === 'Completado' || r.status === 'Cancelado');

    if (loading) return <div className="bg-white p-6 rounded-xl shadow-md text-center">Cargando tus reservas...</div>;

    return (
        <div className="space-y-8">
            <div>
                <h3 className="text-2xl font-bold mb-4">Próximas Reservas y Activas</h3>
                {upcomingRentals.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {upcomingRentals.map(r => <RentalCard key={`${r.id}-${r.detailId}`} rental={r} />)}
                    </div>
                ) : (
                    <div className="bg-white p-6 rounded-xl shadow-md text-center text-gray-500">No tienes próximas reservas.</div>
                )}
            </div>
            <div>
                <h3 className="text-2xl font-bold mb-4">Historial de Reservas</h3>
                {pastRentals.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                       {pastRentals.map(r => <RentalCard key={`${r.id}-${r.detailId}`} rental={r} />)}
                    </div>
                ) : (
                    <div className="bg-white p-6 rounded-xl shadow-md text-center text-gray-500">No hay reservas en tu historial.</div>
                )}
            </div>
        </div>
    );
};

const RentalCard: React.FC<{ rental: Rental }> = ({ rental }) => {
    const getStatusChip = (status: string) => {
        const baseClasses = "px-3 py-1 text-xs font-semibold rounded-full";
        switch (status) {
            case 'Activo': return `${baseClasses} bg-blue-100 text-blue-800`;
            case 'Reservado': return `${baseClasses} bg-yellow-100 text-yellow-800`;
            case 'Completado': return `${baseClasses} bg-green-100 text-green-800`;
            case 'Cancelado': return `${baseClasses} bg-red-100 text-red-800`;
            default: return `${baseClasses} bg-gray-100 text-gray-800`;
        }
    };
    return (
         <div className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col sm:flex-row">
            <img src={rental.resource?.imageUrl || 'https://placehold.co/400x400'} alt={rental.resourceName} className="sm:w-1/3 h-48 sm:h-auto object-cover" />
            <div className="p-5 flex flex-col justify-between w-full">
                <div>
                    <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-lg">{rental.resourceName}</h4>
                        <span className={getStatusChip(rental.status)}>{rental.status}</span>
                    </div>
                    <p className="text-sm text-gray-500">
                        <strong>Desde:</strong> {new Date(rental.startDate).toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500">
                        <strong>Hasta:</strong> {new Date(rental.endDate).toLocaleString()}
                    </p>
                </div>
                <div className="mt-4 pt-4 border-t flex justify-between items-center">
                     <p className="text-sm text-gray-600 truncate">ID: {rental.id}</p>
                     <p className="font-bold text-lg text-primary">S/ {rental.total.toFixed(2)}</p>
                </div>
            </div>
        </div>
    );
};

const ProfileView: React.FC<{user: User}> = ({ user }) => (
    <div className="bg-white p-6 rounded-xl shadow-md">
        <h3 className="text-2xl font-bold mb-6">Mi Perfil</h3>
        <div className="flex items-center space-x-6 mb-8">
            <div className="w-24 h-24 rounded-full bg-neutral flex items-center justify-center text-primary text-4xl font-bold">
                {user.name.charAt(0)}
            </div>
            <div>
                <h4 className="text-xl font-bold">{user.name}</h4>
                <p className="text-gray-500">{user.email}</p>
                <p className="text-sm text-secondary font-semibold mt-1">{user.role}</p>
            </div>
        </div>
         <div className="space-y-4">
            <div>
                <label className="text-sm font-semibold text-gray-600">Nombre Completo</label>
                <input type="text" value={user.name} disabled className="mt-1 p-2 w-full bg-neutral-light rounded-md border cursor-not-allowed"/>
            </div>
            <div>
                <label className="text-sm font-semibold text-gray-600">Correo Electrónico</label>
                <input type="email" value={user.email} disabled className="mt-1 p-2 w-full bg-neutral-light rounded-md border cursor-not-allowed"/>
            </div>
            <button className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-primary-dark transition duration-300 disabled:bg-gray-400" disabled>
                Guardar Cambios
            </button>
        </div>
    </div>
);

const PlaceholderView: React.FC<{title: string, message: string}> = ({ title, message }) => (
     <div className="bg-white p-6 rounded-xl shadow-md text-center">
        <h3 className="text-2xl font-bold mb-4">{title}</h3>
        <p className="text-gray-500">{message}</p>
    </div>
);


export default CustomerDashboard;