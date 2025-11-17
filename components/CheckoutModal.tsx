import React from 'react';
import { CartItem } from '../types';

interface CheckoutModalProps {
  items: CartItem[];
  onConfirm: () => void;
  onClose: () => void;
  onFinish: () => void;
  status: 'idle' | 'loading' | 'success' | 'error';
  error?: string;
}

const CheckoutModal: React.FC<CheckoutModalProps> = ({ items, onConfirm, onClose, onFinish, status, error }) => {
  const total = items.reduce((sum, item) => sum + item.resource.pricePerHour * item.hours, 0);

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return (
          <div className="p-6 text-center h-80 flex flex-col justify-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
            <h2 className="text-2xl font-bold text-neutral-dark mb-2">Procesando Reserva</h2>
            <p className="text-gray-600">Por favor, espere un momento...</p>
          </div>
        );
      
      case 'success':
        return (
          <div className="p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 p-2 flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
            </div>
            <h2 className="text-2xl font-bold text-neutral-dark mb-2">¡Reserva Confirmada!</h2>
            <p className="text-gray-600 mb-6">Tu reserva se ha completado exitosamente. Recibirás un correo con los detalles.</p>
            <div className="bg-neutral-light p-4 rounded-lg mb-6 text-left text-sm">
                <h3 className="font-bold mb-3 text-base text-gray-800">Resumen de la Reserva:</h3>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                    {items.map(item => (
                         <div key={item.resource.id} className="flex justify-between">
                            <span className="text-gray-700">{item.resource.name} ({item.hours}h)</span>
                            <span className="font-medium text-gray-800">S/ {(item.resource.pricePerHour * item.hours).toFixed(2)}</span>
                        </div>
                    ))}
                </div>
                 <div className="flex justify-between font-bold text-base mt-3 pt-3 border-t">
                    <span>Total:</span>
                    <span>S/ {total.toFixed(2)}</span>
                </div>
            </div>
            <button 
                onClick={onFinish} 
                className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-4 rounded-lg transition duration-300"
            >
                Ver mis reservas
            </button>
          </div>
        );

      case 'error':
        return (
          <div className="p-6 text-center">
             <div className="w-16 h-16 rounded-full bg-red-100 p-2 flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
            </div>
            <h2 className="text-2xl font-bold text-neutral-dark mb-2">Error en la Reserva</h2>
            <p className="text-gray-600 mb-6">{error || 'No se pudo completar la reserva. Por favor, inténtelo de nuevo.'}</p>
            <div className="flex space-x-4">
                <button 
                    onClick={onClose} 
                    className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition duration-300"
                >
                    Cerrar
                </button>
                 <button 
                    onClick={onConfirm} 
                    className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-4 rounded-lg transition duration-300"
                >
                    Reintentar
                </button>
            </div>
          </div>
        );

      case 'idle':
      default:
        return (
          <>
            <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition z-10">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <div className="p-6">
                <h2 className="text-2xl font-bold text-neutral-dark mb-4 text-center">Confirmar Reserva</h2>
                <div className="bg-neutral-light p-4 rounded-lg mb-6 text-sm">
                    <h3 className="font-bold mb-3 text-base text-gray-800">Resumen del Pedido:</h3>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                        {items.map(item => (
                            <div key={item.resource.id} className="flex justify-between">
                                <span className="text-gray-700">{item.resource.name} ({item.hours}h)</span>
                                <span className="font-medium text-gray-800">S/ {(item.resource.pricePerHour * item.hours).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between font-bold text-lg mt-4 pt-3 border-t">
                        <span>Total a Pagar:</span>
                        <span>S/ {total.toFixed(2)}</span>
                    </div>
                </div>
                 <div className="p-4 rounded-lg border border-yellow-300 bg-yellow-50 text-yellow-800 text-sm mb-6">
                    <p>Al hacer clic en "Confirmar y Pagar", se procesará el pago y se creará su reserva. Esta acción no se puede deshacer.</p>
                </div>
                <button 
                    onClick={onConfirm}
                    className="w-full bg-secondary text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 transition duration-300 flex items-center justify-center space-x-2"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" /></svg>
                    <span>Confirmar y Pagar</span>
                </button>
            </div>
          </>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full relative animate-fade-in-up">
        {renderContent()}
      </div>
    </div>
  );
};

export default CheckoutModal;