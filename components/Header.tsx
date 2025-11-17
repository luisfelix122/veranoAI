import React from 'react';
import { User } from '../types';

interface HeaderProps {
  user: User | null;
  onLoginClick: () => void;
  onLogoutClick: () => void;
  cartItemCount: number;
  onCartClick: () => void;
  onShowModal: (type: 'cancellation' | 'terms' | 'privacy' | 'contract') => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLoginClick, onLogoutClick, cartItemCount, onCartClick, onShowModal }) => {
  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };
  
  return (
    <header className="bg-white/80 shadow-md backdrop-blur-md sticky top-0 z-40">
      <div className="container mx-auto px-4 md:px-8 py-3 flex justify-between items-center">
        <a href="#" onClick={(e) => scrollToSection(e, 'inicio')} className="flex items-center space-x-2">
           <div className="bg-primary text-white font-bold text-xl rounded-md h-9 w-9 flex items-center justify-center">AV</div>
          <h1 className="text-2xl font-bold text-neutral-dark">AlquilerVerano</h1>
        </a>
        <nav className="hidden md:flex items-center space-x-6">
          <a href="#inicio" onClick={(e) => scrollToSection(e, 'inicio')} className="text-gray-600 hover:text-primary transition duration-300">Inicio</a>
          <a href="#recursos" onClick={(e) => scrollToSection(e, 'recursos')} className="text-gray-600 hover:text-primary transition duration-300">Recursos</a>
          <a href="#sedes" onClick={(e) => scrollToSection(e, 'sedes')} className="text-gray-600 hover:text-primary transition duration-300">Sedes</a>
          <a href="#contacto" onClick={(e) => scrollToSection(e, 'contacto')} className="text-gray-600 hover:text-primary transition duration-300">Contacto</a>
        </nav>
        <div className="flex items-center space-x-4">
          <button onClick={onCartClick} className="relative text-gray-600 hover:text-primary transition duration-300">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{cartItemCount}</span>
            )}
          </button>
          {user ? (
            <div className="flex items-center space-x-4">
              <span className="text-gray-600 hidden md:block">
                Hola, <span className="font-semibold">{user.name.split(' ')[0]}</span>
              </span>
              <button
                onClick={onLogoutClick}
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
              >
                Salir
              </button>
            </div>
          ) : (
            <button
              onClick={onLoginClick}
              className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg transition duration-300"
            >
              Ingresar
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;