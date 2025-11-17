import React from 'react';
import { CartItem, User } from '../types';

interface CartProps {
  items: CartItem[];
  onClose: () => void;
  setCartItems: React.Dispatch<React.SetStateAction<CartItem[]>>;
  user: User | null;
  onLoginClick: () => void;
  onProceedToCheckout: () => void;
}

const Cart: React.FC<CartProps> = ({ items, onClose, setCartItems, user, onLoginClick, onProceedToCheckout }) => {
  const total = items.reduce((sum, item) => sum + item.resource.pricePerHour * item.hours, 0);

  const handleRemoveItem = (resourceId: string) => {
    setCartItems(prevItems => prevItems.filter(item => item.resource.id !== resourceId));
  }
  
  const handleCheckoutClick = () => {
      if (user) {
          onProceedToCheckout();
      } else {
          onClose(); // Close cart before showing login
          onLoginClick();
      }
  }

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex justify-end z-50">
      <div className="bg-white h-full w-full max-w-md shadow-2xl flex flex-col animate-slide-in-right">
        <div className="p-4 flex justify-between items-center border-b">
          <h2 className="text-xl font-bold">Carrito de Compras</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 transition">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        {items.length === 0 ? (
          <div className="flex-grow flex items-center justify-center text-gray-500">
            Tu carrito está vacío.
          </div>
        ) : (
          <div className="flex-grow overflow-y-auto p-4">
            {items.map(item => (
              <div key={item.resource.id} className="flex items-center space-x-4 mb-4 pb-4 border-b last:border-b-0">
                <img src={item.resource.imageUrl} alt={item.resource.name} className="w-20 h-20 rounded-md object-cover" />
                <div className="flex-grow">
                  <h4 className="font-bold">{item.resource.name}</h4>
                  <p className="text-sm text-gray-500">{item.hours} hora(s) x S/ {item.resource.pricePerHour.toFixed(2)}</p>
                  <p className="font-semibold text-primary">Subtotal: S/ {(item.resource.pricePerHour * item.hours).toFixed(2)}</p>
                </div>
                <button onClick={() => handleRemoveItem(item.resource.id)} className="text-red-500 hover:text-red-700">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                </button>
              </div>
            ))}
          </div>
        )}

        {items.length > 0 && (
          <div className="p-4 border-t">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-bold">Total General:</span>
              <span className="text-2xl font-bold text-primary">S/ {total.toFixed(2)}</span>
            </div>
            <button 
              onClick={handleCheckoutClick}
              className="w-full bg-secondary text-white font-bold py-3 rounded-lg hover:opacity-90 transition duration-300"
            >
              {user ? 'Proceder al Pago' : 'Iniciar Sesión para Pagar'}
            </button>
          </div>
        )}
      </div>
       <style>{`
        @keyframes slide-in-right {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-in-right { animation: slide-in-right 0.3s ease-out; }
      `}</style>
    </div>
  );
};

export default Cart;