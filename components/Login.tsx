import React, { useState } from 'react';

interface LoginProps {
  onLogin: (email: string, password: string) => void;
  onRegister: (name: string, email: string, password: string) => void;
  onCancel: () => void;
  onGoogleLogin: () => void;
}

const GoogleIcon = () => (
    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
        <path fill="none" d="M0 0h48v48H0z"></path>
    </svg>
);


const Login: React.FC<LoginProps> = ({ onLogin, onRegister, onCancel, onGoogleLogin }) => {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      onLogin(email, password);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email && password) {
      onRegister(name, email, password);
    }
  };

  const TabButton: React.FC<{mode: 'login' | 'signup', children: React.ReactNode}> = ({ mode, children }) => (
    <button
      onClick={() => setAuthMode(mode)}
      className={`w-1/2 py-3 text-center font-semibold transition-colors duration-300 ${
        authMode === mode ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'
      }`}
    >
      {children}
    </button>
  );

  const googleButtonText = authMode === 'login' ? 'Continuar con Google' : 'Registrarse con Google';
  
  const googleButton = (
    <button 
        type="button"
        onClick={onGoogleLogin} 
        className="w-full bg-white border border-gray-300 text-gray-700 font-semibold py-2.5 px-4 rounded-lg transition duration-300 hover:bg-gray-50 flex items-center justify-center space-x-3"
    >
        <GoogleIcon />
        <span>{googleButtonText}</span>
    </button>
  );

  const separator = (
    <div className="my-6 flex items-center">
        <div className="flex-grow border-t border-gray-300"></div>
        <span className="flex-shrink mx-4 text-gray-400 text-sm">O</span>
        <div className="flex-grow border-t border-gray-300"></div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full m-4 animate-fade-in-up overflow-hidden">
        <div className="flex border-b">
          <TabButton mode="login">Iniciar Sesión</TabButton>
          <TabButton mode="signup">Registrarse</TabButton>
        </div>
        
        <div className="p-8">
          {authMode === 'login' ? (
            <>
              <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Bienvenido de Vuelta</h2>
              <p className="text-center text-gray-500 mb-6">Accede a tu panel de control.</p>
              <form onSubmit={handleLoginSubmit}>
                <div className="mb-4">
                  <label htmlFor="login-email" className="block text-gray-700 text-sm font-bold mb-2">Correo Electrónico</label>
                  <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="shadow-inner appearance-none border rounded-lg w-full py-2.5 px-3 bg-gray-50 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary" placeholder="tu@correo.com" required/>
                </div>
                <div className="mb-6">
                  <label htmlFor="login-password" className="block text-gray-700 text-sm font-bold mb-2">Contraseña</label>
                  <input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="shadow-inner appearance-none border rounded-lg w-full py-2.5 px-3 bg-gray-50 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary" placeholder="••••••••" required/>
                </div>
                <button type="submit" className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-4 rounded-lg transition duration-300">Ingresar</button>
              </form>
              {separator}
              {googleButton}
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Crear una Cuenta</h2>
              <p className="text-center text-gray-500 mb-6">Únete y empieza tu próxima aventura.</p>
              <form onSubmit={handleRegisterSubmit}>
                <div className="mb-4">
                  <label htmlFor="signup-name" className="block text-gray-700 text-sm font-bold mb-2">Nombre Completo</label>
                  <input id="signup-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="shadow-inner appearance-none border rounded-lg w-full py-2.5 px-3 bg-gray-50 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Ej: Juan Pérez" required/>
                </div>
                <div className="mb-4">
                  <label htmlFor="signup-email" className="block text-gray-700 text-sm font-bold mb-2">Correo Electrónico</label>
                  <input id="signup-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="shadow-inner appearance-none border rounded-lg w-full py-2.5 px-3 bg-gray-50 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary" placeholder="tu@correo.com" required/>
                </div>
                <div className="mb-6">
                  <label htmlFor="signup-password" className="block text-gray-700 text-sm font-bold mb-2">Contraseña</label>
                  <input id="signup-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="shadow-inner appearance-none border rounded-lg w-full py-2.5 px-3 bg-gray-50 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary" placeholder="••••••••" required/>
                </div>
                <button type="submit" className="w-full bg-secondary text-white font-bold py-3 px-4 rounded-lg transition duration-300 hover:opacity-90">Crear Cuenta</button>
              </form>
              {separator}
              {googleButton}
            </>
          )}
          <button onClick={onCancel} className="w-full text-center text-gray-500 mt-6 text-sm hover:text-gray-700">Cancelar</button>
        </div>
      </div>
    </div>
  );
};

export default Login;
