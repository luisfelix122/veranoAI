import React from 'react';

interface FooterProps {
  onShowModal: (type: 'cancellation' | 'terms' | 'privacy' | 'contract') => void;
}

const Footer: React.FC<FooterProps> = ({ onShowModal }) => {
    const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };
    
    const handleModalClick = (e: React.MouseEvent<HTMLAnchorElement>, type: 'cancellation' | 'terms' | 'privacy' | 'contract') => {
        e.preventDefault();
        onShowModal(type);
    };

    return (
        <footer id="contacto" className="bg-neutral-dark text-white scroll-mt-20">
            <div className="container mx-auto px-4 md:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Column 1: Brand */}
                    <div className="md:col-span-1">
                        <div className="flex items-center space-x-2 mb-4">
                            <div className="bg-primary text-white font-bold text-xl rounded-md h-9 w-9 flex items-center justify-center">AV</div>
                            <h2 className="text-xl font-bold">AlquilerVerano</h2>
                        </div>
                        <p className="text-gray-400 text-sm">Gestionamos el alquiler de vehículos y equipos turísticos por horas para turistas nacionales y extranjeros.</p>
                    </div>

                    {/* Column 2: Quick Links */}
                    <div>
                        <h3 className="font-bold text-lg mb-4">Enlaces Rápidos</h3>
                        <ul className="space-y-2 text-sm">
                            <li><a href="#inicio" onClick={(e) => handleLinkClick(e, 'inicio')} className="text-gray-400 hover:text-white transition">Inicio</a></li>
                            <li><a href="#recursos" onClick={(e) => handleLinkClick(e, 'recursos')} className="text-gray-400 hover:text-white transition">Recursos</a></li>
                            <li><a href="#sedes" onClick={(e) => handleLinkClick(e, 'sedes')} className="text-gray-400 hover:text-white transition">Sedes</a></li>
                            <li><a href="#" onClick={(e) => handleModalClick(e, 'cancellation')} className="text-gray-400 hover:text-white transition">Política de Cancelación</a></li>
                        </ul>
                    </div>
                    
                    {/* Column 3: Legal */}
                     <div>
                        <h3 className="font-bold text-lg mb-4">Legal</h3>
                        <ul className="space-y-2 text-sm">
                            <li><a href="#" onClick={(e) => handleModalClick(e, 'terms')} className="text-gray-400 hover:text-white transition">Términos y Condiciones</a></li>
                            <li><a href="#" onClick={(e) => handleModalClick(e, 'privacy')} className="text-gray-400 hover:text-white transition">Política de Privacidad</a></li>
                            <li><a href="#" onClick={(e) => handleModalClick(e, 'contract')} className="text-gray-400 hover:text-white transition">Contrato de Alquiler</a></li>
                        </ul>
                    </div>

                    {/* Column 4: Contact */}
                    <div>
                        <h3 className="font-bold text-lg mb-4">Contacto</h3>
                        <div className="text-sm space-y-3">
                           <p className="flex items-start text-gray-400"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 mt-0.5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg> info@alquilerverano.com</p>
                           <p className="flex items-start text-gray-400"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 mt-0.5 text-primary flex-shrink-0" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg> Sede Costa: +51 987 654 321</p>
                        </div>
                        <h3 className="font-bold text-lg mt-6 mb-4">Medios de Pago</h3>
                        <div className="flex space-x-2">
                           <div className="bg-white rounded px-2 py-1 text-xs font-bold text-blue-900">Visa</div>
                           <div className="bg-white rounded px-2 py-1 text-xs font-bold text-red-600">MC</div>
                           <div className="bg-white rounded px-2 py-1 text-xs font-bold text-purple-600">Yape</div>
                        </div>
                    </div>
                </div>

                <div className="mt-10 pt-6 border-t border-gray-700 text-center text-sm text-gray-500">
                    <p>&copy; 2025 Alquiler de Recursos de Verano. Todos los derechos reservados.</p>
                    <p>Desarrollado basado en el proyecto de Ingeniería de Procesos de Negocios - UNP FII.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;