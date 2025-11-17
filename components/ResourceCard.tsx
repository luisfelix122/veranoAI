import React from 'react';
import { Resource, ResourceStatus } from '../types';

interface ResourceCardProps {
  resource: Resource;
  onReserveClick: (resource: Resource) => void;
}

const getStatusColor = (status: ResourceStatus): string => {
    switch (status) {
        case ResourceStatus.AVAILABLE:
            return 'bg-green-100 text-green-800';
        case ResourceStatus.RESERVED:
            return 'bg-yellow-100 text-yellow-800';
        case ResourceStatus.IN_USE:
            return 'bg-blue-100 text-blue-800';
        case ResourceStatus.MAINTENANCE:
        case ResourceStatus.CLEANING:
            return 'bg-purple-100 text-purple-800';
        case ResourceStatus.OUT_OF_SERVICE:
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}

const ResourceCard: React.FC<ResourceCardProps> = ({ resource, onReserveClick }) => {

  const renderButton = () => {
    const baseClasses = "w-full font-bold py-2.5 px-4 rounded-lg transition duration-300";

    switch (resource.status) {
      case ResourceStatus.AVAILABLE:
        return (
          <button 
            onClick={() => onReserveClick(resource)}
            className={`${baseClasses} bg-primary text-white hover:bg-primary-dark`}
          >
            Reservar Ahora
          </button>
        );
      case ResourceStatus.IN_USE:
        return (
          <button 
            className={`${baseClasses} bg-neutral text-neutral-dark cursor-not-allowed`}
            disabled
          >
            No Disponible
          </button>
        );
      default: // RESERVED, MAINTENANCE, OUT_OF_SERVICE, CLEANING
        return (
          <button 
            className={`${baseClasses} bg-neutral-dark text-white cursor-not-allowed`}
            disabled
          >
            No Disponible
          </button>
        );
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300 ease-in-out flex flex-col">
      <div className="relative">
        <img className="w-full h-52 object-cover" src={resource.imageUrl} alt={resource.name} />
        <span className={`absolute top-2 right-2 text-xs font-semibold mr-2 px-2.5 py-0.5 rounded-full ${getStatusColor(resource.status)}`}>
            {resource.status}
        </span>
      </div>
      <div className="p-5 flex flex-col flex-grow">
        <h3 className="font-bold text-xl text-neutral-dark mb-2">{resource.name}</h3>
        <p className="text-gray-600 text-sm mb-4 flex-grow">{resource.description}</p>
        <div className="mt-auto pt-4 border-t border-neutral">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <span className="text-sm text-gray-500">Ubicación:</span>
                    <p className="font-semibold text-gray-700">{resource.location}</p>
                </div>
                <div className="text-right">
                    <span className="text-sm text-gray-500">Desde:</span>
                    <p className="font-bold text-lg text-primary">S/ {resource.pricePerHour.toFixed(2)}<span className="font-normal text-sm">/hr</span></p>
                </div>
            </div>
            {renderButton()}
        </div>
      </div>
    </div>
  );
};

export default ResourceCard;