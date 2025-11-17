import React, { useState, useEffect } from 'react';
import { User, Rental } from '../../types';
import { api } from '../../services/api';

interface VendorDashboardProps {
  user: User;
}

const VendorDashboard: React.FC<VendorDashboardProps> = ({ user }) => {
    const [rentals, setRentals] = useState<Rental[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getRentalsByVendor(user.id)
            .then(data => {
                setRentals(data);
                setLoading(false);
            });
    }, [user.id]);

    if(loading) return <p>Cargando datos del vendedor...</p>;

    const activeRentals = rentals.filter(r => r.status === 'Activo' || r.status === 'Reservado');
    const completedRentals = rentals.filter(r => r.status === 'Completado');

    return (
        <div className="container mx-auto p-4 md:p-8">
            <h2 className="text-3xl font-bold mb-2">Panel de Vendedor</h2>
            <p className="text-gray-600 mb-6">Bienvenido, {user.name}. Aquí puedes gestionar los alquileres de tu turno.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Rental Management */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-xl font-bold mb-4">Gestión de Alquileres</h3>
                    <button className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-dark transition duration-300 mb-6">
                        Registrar Nuevo Alquiler
                    </button>

                    <div>
                        <h4 className="font-semibold text-lg mb-2">Alquileres Activos/Reservados</h4>
                         {activeRentals.length > 0 ? (
                            <ul className="divide-y divide-neutral">
                                {activeRentals.map(rental => (
                                    <li key={rental.id} className="py-3">
                                        <p className="font-semibold">{rental.resourceName} - {rental.customerName}</p>
                                        <p className="text-sm text-gray-500">Estado: {rental.status}</p>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-500">No hay alquileres activos o reservados.</p>
                        )}
                    </div>
                </div>

                {/* Sales Reports */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-xl font-bold mb-4">Reporte de Ventas (Turno)</h3>
                     {completedRentals.length > 0 ? (
                            <ul className="divide-y divide-neutral">
                                {completedRentals.map(rental => (
                                    <li key={rental.id} className="py-3 flex justify-between">
                                        <div>
                                            <p className="font-semibold">{rental.resourceName}</p>
                                            <p className="text-sm text-gray-500">Cliente: {rental.customerName}</p>
                                        </div>
                                        <p className="font-bold text-green-600">S/. {rental.total.toFixed(2)}</p>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-500">No hay alquileres completados en este turno.</p>
                        )}
                    <div className="mt-4 pt-4 border-t font-bold text-right text-xl">
                        Total Ventas: S/. {completedRentals.reduce((sum, r) => sum + r.total, 0).toFixed(2)}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VendorDashboard;
