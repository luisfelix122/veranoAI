import React, { useState, useCallback, useEffect } from 'react';
import { User, Role, Resource, CartItem } from './types';
import Header from './components/Header';
import HomePage from './components/HomePage';
import Login from './components/Login';
import AdminDashboard from './components/dashboards/AdminDashboard';
import VendorDashboard from './components/dashboards/VendorDashboard';
import CustomerDashboard, { ActiveView } from './components/dashboards/CustomerDashboard';
import ReservationModal from './components/ReservationModal';
import Cart from './components/Cart';
import Footer from './components/Footer';
import InfoModal from './components/InfoModal';
import CheckoutModal from './components/CheckoutModal';
import { api } from './services/api';
import { supabase } from './services/supabaseClient';

const modalContents = {
  cancellation: {
    title: 'Política de Cancelación',
    imageUrl: 'https://images.unsplash.com/photo-1506748686214-e9df14d4d9d0?q=80&w=1200&auto=format&fit=crop',
    content: (
      <ul className="space-y-3 text-gray-600 list-disc list-inside">
        <li>Reservas canceladas con más de <strong>48 horas de antelación</strong> recibirán un reembolso completo.</li>
        <li>Cancelaciones realizadas entre <strong>24 y 48 horas antes</strong> de la hora de reserva recibirán un reembolso del 50% del monto total.</li>
        <li>No se realizarán reembolsos por cancelaciones con <strong>menos de 24 horas</strong> de antelación o en caso de no presentarse.</li>
        <li>Para modificar una reserva, contáctenos directamente con al menos 24 horas de anticipación. Las modificaciones están sujetas a disponibilidad.</li>
      </ul>
    )
  },
  terms: {
    title: 'Términos y Condiciones',
    imageUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=1200&auto=format&fit=crop',
    content: (
       <ul className="space-y-3 text-gray-600 list-disc list-inside">
        <li>El arrendatario debe ser <strong>mayor de 18 años</strong> y presentar una identificación válida (DNI o pasaporte).</li>
        <li>El uso de los equipos y vehículos es bajo la <strong>total responsabilidad del arrendatario</strong>.</li>
        <li>Cualquier daño, pérdida o robo del equipo incurrirá en costos de reparación o reposición que serán cubiertos íntegramente por el arrendatario.</li>
        <li>AlquilerVerano no se hace responsable por accidentes o lesiones personales durante el período de uso de los recursos alquilados.</li>
      </ul>
    )
  },
  privacy: {
    title: 'Política de Privacidad',
    imageUrl: 'https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?q=80&w=1200&auto=format&fit=crop',
    content: (
       <ul className="space-y-3 text-gray-600 list-disc list-inside">
        <li>Recopilamos datos personales (nombre, email, teléfono) únicamente para la <strong>gestión de reservas y comunicación</strong> con el cliente.</li>
        <li><strong>No compartimos su información personal</strong> con terceros sin su consentimiento explícito, salvo que sea requerido por ley.</li>
        <li>Utilizamos cookies en nuestro sitio web para mejorar la experiencia del usuario y para fines analíticos.</li>
        <li>Usted tiene derecho a acceder, rectificar o eliminar sus datos personales de nuestra base de datos en cualquier momento, contactándonos a través de nuestros canales oficiales.</li>
      </ul>
    )
  },
  contract: {
    title: 'Contrato de Alquiler',
    imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=1200&auto=format&fit=crop',
    content: (
      <ul className="space-y-3 text-gray-600 list-disc list-inside">
        <li>Este documento representa un acuerdo legal entre <strong>AlquilerVerano (el arrendador)</strong> y el <strong>cliente (el arrendatario)</strong>.</li>
        <li>El arrendatario se compromete a devolver el equipo en las <strong>mismas condiciones</strong> en que fue recibido, salvo el desgaste normal por uso adecuado.</li>
        <li>El período de alquiler comienza y termina en las fechas y horas exactas especificadas en el comprobante de reserva.</li>
        <li>El pago completo debe realizarse antes de la entrega del equipo o recurso. La firma de este contrato implica la aceptación de todos los términos y condiciones.</li>
      </ul>
    )
  }
};

type ModalType = keyof typeof modalContents;

type PurchaseStatus = {
    status: 'idle' | 'loading' | 'success' | 'error';
    error?: string;
};


const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [showLogin, setShowLogin] = useState<boolean>(false);
  const [showCart, setShowCart] = useState<boolean>(false);
  const [showCheckout, setShowCheckout] = useState<boolean>(false);
  const [customerDashboardView, setCustomerDashboardView] = useState<ActiveView>('explorar');
  
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [activeModal, setActiveModal] = useState<ModalType | null>(null);
  const [purchaseStatus, setPurchaseStatus] = useState<PurchaseStatus>({ status: 'idle' });

  useEffect(() => {
    setSessionLoading(true);
    const getSession = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
            const { data: profile } = await supabase
                .from('usuario')
                .select('*, tipo_usuario(nombre)')
                .eq('id', session.user.id)
                .single();
            if (profile) {
                setCurrentUser({
                    id: profile.id,
                    name: `${profile.nombres} ${profile.apellidos}`,
                    email: profile.correo,
                    role: profile.tipo_usuario.nombre as Role,
                });
            } else if (session.user) {
                 setCurrentUser({
                    id: session.user.id,
                    name: session.user.user_metadata.full_name || session.user.email,
                    email: session.user.email!,
                    role: Role.CUSTOMER,
                });
            }
        }
        setSessionLoading(false);
    };

    getSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
        async (_event, session) => {
            if (session?.user) {
                const { data: profile } = await supabase
                    .from('usuario')
                    .select('*, tipo_usuario(nombre)')
                    .eq('id', session.user.id)
                    .single();
                 if (profile) {
                    setCurrentUser({
                        id: profile.id,
                        name: `${profile.nombres} ${profile.apellidos}`,
                        email: profile.correo,
                        role: profile.tipo_usuario.nombre as Role,
                    });
                } else {
                     setCurrentUser({
                        id: session.user.id,
                        name: session.user.user_metadata.full_name || session.user.email,
                        email: session.user.email!,
                        role: Role.CUSTOMER,
                    });
                }
            } else {
                setCurrentUser(null);
            }
        }
    );

    return () => {
        authListener?.subscription.unsubscribe();
    };
}, []);

  const handleLogin = useCallback(async (email: string, password: string) => {
    try {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setShowLogin(false);
    } catch (error: any) {
        alert('Error al iniciar sesión: ' + error.message);
    }
  }, []);
  
  const handleRegister = useCallback(async (name: string, email: string, password: string) => {
     try {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { 
                    name: name,
                    full_name: name
                }
            }
        });

        if (error) throw error;
        if (!data.user) throw new Error("No se pudo crear el usuario.");

        setShowLogin(false);
        alert('¡Registro exitoso! Por favor, revisa tu correo para verificar tu cuenta.');

    } catch (error: any) {
        alert('Error en el registro: ' + error.message);
    }
  }, []);

  const handleLogout = useCallback(async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
  }, []);

  const handleGoogleLogin = async () => {
    try {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
              // Esta línea es la clave para que funcione en localhost
              redirectTo: window.location.origin
            }
        });
        if (error) throw error;
    } catch (error: any) {
        alert('Error al iniciar sesión con Google: ' + error.message);
    }
  };

  const handleOpenReservationModal = (resource: Resource) => {
    setSelectedResource(resource);
  };
  
  const handleShowModal = (type: ModalType) => {
    setActiveModal(type);
  }

  const handleAddToCart = (item: CartItem) => {
    setCartItems(prevItems => {
        const existingItem = prevItems.find(i => i.resource.id === item.resource.id);
        if (existingItem) {
            return prevItems.map(i => i.resource.id === item.resource.id ? { ...i, hours: i.hours + item.hours } : i);
        }
        return [...prevItems, item];
    });
    setSelectedResource(null);
    setShowCart(true); 
  };
  
  const handleProceedToCheckout = () => {
    setShowCart(false);
    setShowCheckout(true);
    setPurchaseStatus({ status: 'idle' });
  };

  const handleConfirmPurchase = async () => {
    if (!currentUser || cartItems.length === 0) return;

    setPurchaseStatus({ status: 'loading' });
    try {
        await api.createRentals(cartItems, currentUser);
        setPurchaseStatus({ status: 'success' });
    } catch (error: any) {
        console.error("Failed to confirm purchase:", error);
        setPurchaseStatus({ status: 'error', error: error.message || 'Ocurrió un error inesperado.' });
    }
  };

  const handleFinishCheckout = () => {
    setCartItems([]);
    setShowCheckout(false);
    setPurchaseStatus({ status: 'idle' });
    setCustomerDashboardView('reservas');
  };

  const handleCancelCheckout = () => {
    setShowCheckout(false);
    setPurchaseStatus({ status: 'idle' });
  };

  const renderContent = () => {
    if (sessionLoading) {
      return <div className="flex-grow flex items-center justify-center"><p className="text-xl font-semibold">Cargando...</p></div>;
    }
    
    if (!currentUser) {
      return <HomePage onReserveClick={handleOpenReservationModal} />;
    }

    switch (currentUser.role) {
      case Role.ADMIN:
        return <AdminDashboard />;
      case Role.VENDOR:
        return <VendorDashboard user={currentUser} />;
      case Role.CUSTOMER:
        return <CustomerDashboard 
                    user={currentUser} 
                    onReserveClick={handleOpenReservationModal}
                    initialView={customerDashboardView} 
                />;
      default:
        return <HomePage onReserveClick={handleOpenReservationModal} />;
    }
  };

  return (
    <div className="min-h-screen bg-neutral-light font-sans text-neutral-dark flex flex-col">
      <Header
        user={currentUser}
        onLoginClick={() => setShowLogin(true)}
        onLogoutClick={handleLogout}
        cartItemCount={cartItems.length}
        onCartClick={() => setShowCart(true)}
        onShowModal={handleShowModal}
      />
      <main className="flex-grow">
        {renderContent()}
      </main>
      
      {showLogin && <Login 
          onLogin={handleLogin} 
          onRegister={handleRegister} 
          onCancel={() => setShowLogin(false)} 
          onGoogleLogin={handleGoogleLogin}
      />}
      
      {selectedResource && (
        <ReservationModal
          resource={selectedResource}
          onClose={() => setSelectedResource(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      {showCart && (
          <Cart 
              items={cartItems} 
              onClose={() => setShowCart(false)} 
              setCartItems={setCartItems}
              user={currentUser}
              onLoginClick={() => setShowLogin(true)}
              onProceedToCheckout={handleProceedToCheckout}
          />
      )}
      
      {showCheckout && (
        <CheckoutModal
          items={cartItems}
          onConfirm={handleConfirmPurchase}
          onClose={handleCancelCheckout}
          onFinish={handleFinishCheckout}
          status={purchaseStatus.status}
          error={purchaseStatus.error}
        />
      )}
      
      {activeModal && (
        <InfoModal 
          title={modalContents[activeModal].title}
          imageUrl={modalContents[activeModal].imageUrl}
          onClose={() => setActiveModal(null)}
        >
          {modalContents[activeModal].content}
        </InfoModal>
      )}

      <Footer onShowModal={handleShowModal} />
    </div>
  );
};

export default App;