import React from 'react';

interface InfoModalProps {
  title: string;
  imageUrl: string;
  onClose: () => void;
  children: React.ReactNode;
}

const InfoModal: React.FC<InfoModalProps> = ({ title, imageUrl, onClose, children }) => {
  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full relative animate-fade-in-up overflow-hidden">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-200 bg-black/30 rounded-full p-1 hover:bg-black/50 transition z-10">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
        
        <div className="relative">
            <img src={imageUrl} alt={title} className="w-full h-48 object-cover"/>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <h2 className="absolute bottom-4 left-6 text-3xl font-bold text-white drop-shadow-lg">{title}</h2>
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {children}
        </div>
        
         <div className="p-4 bg-gray-50 border-t text-right">
            <button 
                onClick={onClose} 
                className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-6 rounded-lg transition duration-300"
            >
                Entendido
            </button>
        </div>
      </div>
    </div>
  );
};

export default InfoModal;