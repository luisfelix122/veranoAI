import React, { useState, useEffect } from 'react';
import { Rental } from '../../../types';
import { api } from '../../../services/api';

const Reports: React.FC = () => {
    const [rentals, setRentals] = useState<Rental[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getRentals().then(data => {
            setRentals(data);
            setLoading(false);
        });
    }, []);

    if (loading) return <p>Cargando reportes...</p>;

    return (
        <div>
            <h3 className="text-xl font-bold mb-4">Reporte General de Alquileres</h3>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-neutral">
                    <thead className="bg-neutral-light">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recurso</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha Inicio</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-neutral">
                        {rentals.map(rental => (
                            <tr key={rental.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{rental.resourceName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{rental.customerName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(rental.startDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">S/. {rental.total.toFixed(2)}</td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        rental.status === 'Completado' ? 'bg-green-100 text-green-800' : 
                                        rental.status === 'Activo' ? 'bg-blue-100 text-blue-800' :
                                        rental.status === 'Reservado' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                        {rental.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Reports;
