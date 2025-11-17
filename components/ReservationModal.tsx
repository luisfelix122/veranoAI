import React, { useState } from 'react';
import { Resource, CartItem } from '../types';

interface ReservationModalProps {
  resource: Resource;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

const ReservationModal: React.FC<ReservationModalProps> = ({ resource, onClose, onAddToCart }) => {
  const [hours, setHours] = useState<number>(1);

  const handleHoursChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    setHours(value > 0 ? value : 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddToCart({ resource, hours });
  };

  const total = resource.pricePerHour * hours;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full relative animate-fade-in-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        <div className="p-6">
            <h2 className="text-2xl font-bold text-neutral-dark mb-4">Reservar {resource.name}</h2>
            <div className="bg-primary text-white h-32 rounded-lg flex items-center justify-center mb-4">
                <h3 className="text-3xl font-bold">{resource.name}</h3>
            </div>
            
            <p className="text-gray-600 mb-4">Estás a punto de reservar <span className="font-bold">{resource.name}</span>.</p>
            <p className="text-3xl font-bold text-primary mb-4">S/ {resource.pricePerHour.toFixed(2)} <span className="text-lg font-normal text-gray-500">/ hora</span></p>

            <div className="bg-neutral-light p-4 rounded-lg mb-4 text-sm text-gray-700">
                <h4 className="font-bold mb-2">Reglas de Alquiler:</h4>
                <ul className="list-disc list-inside space-y-1">
                    <li>El alquiler es exclusivamente por horas (sin fracciones).</li>
                    <li>Se requiere DNI (nacionales) o Pasaporte (extranjeros).</li>
                    <li>Licencia de conducir requerida para motos/cuatrimotos.</li>
                    <li>Se requiere pago completo o adelanto del 60% para reservar.</li>
                </ul>
            </div>
            
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label htmlFor="hours" className="block text-sm font-bold text-gray-700 mb-2">¿Cuántas horas deseas alquilar?</label>
                    <input
                        id="hours"
                        type="number"
                        min="1"
                        value={hours}
                        onChange={handleHoursChange}
                        className="shadow-inner appearance-none border rounded-lg w-full py-2.5 px-3 bg-gray-50 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>
                
                <div className="text-right mb-4">
                    <span className="text-gray-600">Total: </span>
                    <span className="text-2xl font-bold text-primary">S/ {total.toFixed(2)}</span>
                    <p className="text-xs text-gray-500">(IGV Incluido)</p>
                </div>

                <button type="submit" className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-4 rounded-lg transition duration-300 flex items-center justify-center space-x-2">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" /></svg>
                    <span>Agregar al Carrito</span>
                </button>
            </form>
        </div>
      </div>
    </div>
  );
};

export default ReservationModal;