import React, { useState, useEffect } from 'react';
import { Promotion } from '../../../types';
import { api } from '../../../services/api';

type FormValues = {
    id?: string;
    description: string;
    discountType: 'percentage' | 'fixed';
    discountValue: string; // Handle as string for better UX
    condition: string | null;
};

const PromotionFormModal: React.FC<{
    promotion: Partial<Promotion> | null;
    onSave: (promotion: Partial<Promotion>) => void;
    onClose: () => void;
    isSaving: boolean;
}> = ({ promotion, onSave, onClose, isSaving }) => {
    
    const getInitialFormState = (): FormValues => ({
        description: promotion?.description || '',
        discountType: promotion?.discountType || 'percentage',
        discountValue: promotion?.discountValue?.toString() || '0',
        condition: promotion?.condition || null,
        id: promotion?.id
    });
    
    const [formValues, setFormValues] = useState<FormValues>(getInitialFormState());

    useEffect(() => {
        setFormValues(getInitialFormState());
    }, [promotion]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormValues(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const dataToSave: Partial<Promotion> = {
            ...formValues,
            condition: formValues.condition === '' ? null : formValues.condition,
            discountValue: Number(formValues.discountValue) || 0,
            discountType: formValues.discountType
        };
        onSave(dataToSave);
    };

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl max-w-md w-full relative animate-fade-in-up">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <form onSubmit={handleSubmit} className="p-6">
                    <h2 className="text-xl font-bold mb-4">{promotion?.id ? 'Editar' : 'Añadir'} Promoción</h2>
                    <div className="space-y-4">
                        <input type="text" name="description" value={formValues.description} onChange={handleChange} placeholder="Descripción" className="w-full p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" required />
                        <textarea name="condition" value={formValues.condition || ''} onChange={handleChange} placeholder="Condición (ej. 'Alquileres de más de 3 horas')" className="w-full p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" rows={2}></textarea>
                        <div className="flex space-x-2">
                             <select name="discountType" value={formValues.discountType} onChange={handleChange} className="w-1/2 p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary">
                                <option value="percentage">Porcentaje (%)</option>
                                <option value="fixed">Monto Fijo (S/)</option>
                            </select>
                            <input type="text" inputMode="decimal" name="discountValue" value={formValues.discountValue} onChange={handleChange} placeholder="Valor del Descuento" className="w-1/2 p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" required />
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="bg-gray-200 text-gray-700 font-bold py-2 px-4 rounded-lg">Cancelar</button>
                        <button type="submit" className="bg-primary text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-400" disabled={isSaving}>
                            {isSaving ? 'Guardando...' : 'Guardar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const PromotionsManagement: React.FC = () => {
    const [promotions, setPromotions] = useState<Promotion[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPromotion, setEditingPromotion] = useState<Partial<Promotion> | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchPromotions = async () => {
            setLoading(true);
            try {
                const data = await api.getPromotions();
                setPromotions(data);
            } catch (error) {
                console.error(error);
                alert('Error al cargar promociones.');
            } finally {
                setLoading(false);
            }
        };
        fetchPromotions();
    }, []);

    const handleAdd = () => {
        setEditingPromotion({});
        setIsModalOpen(true);
    };

    const handleEdit = (promo: Promotion) => {
        setEditingPromotion(promo);
        setIsModalOpen(true);
    };

    const handleDelete = async (promoId: string) => {
        if (window.confirm('¿Está seguro de que desea eliminar esta promoción?')) {
            try {
                await api.deletePromotion(promoId);
                setPromotions(prev => prev.filter(p => p.id !== promoId));
            } catch (error: any) {
                 if (error.code === '23503') {
                    alert('Error: No se puede eliminar la promoción porque ya ha sido aplicada a uno o más alquileres.');
                } else {
                    alert('Error al eliminar la promoción: ' + error.message);
                }
            }
        }
    };

    const handleSave = async (promo: Partial<Promotion>) => {
        setIsSaving(true);
        try {
            if (promo.id) {
                const updatedPromo = await api.updatePromotion(promo.id, promo);
                setPromotions(prev => prev.map(p => p.id === updatedPromo.id ? updatedPromo : p));
            } else {
                const newPromo = await api.createPromotion(promo as Omit<Promotion, 'id'>);
                setPromotions(prev => [...prev, newPromo]);
            }
            setIsModalOpen(false);
            setEditingPromotion(null);
        } catch (error: any) {
            alert('Error al guardar la promoción: ' + error.message);
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) return <p>Cargando promociones...</p>;

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Gestión de Promociones</h3>
                <button onClick={handleAdd} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
                    Añadir Promoción
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-neutral">
                    <thead className="bg-neutral-light">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Condición</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descuento</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-neutral">
                        {promotions.map(promo => (
                            <tr key={promo.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{promo.description}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{promo.condition || 'N/A'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {promo.discountType === 'percentage' ? `${promo.discountValue}%` : `S/. ${promo.discountValue.toFixed(2)}`}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                    <button onClick={() => handleEdit(promo)} className="text-indigo-600 hover:text-indigo-900 p-1">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                                    </button>
                                    <button onClick={() => handleDelete(promo.id)} className="text-red-600 hover:text-red-900 p-1">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {isModalOpen && <PromotionFormModal promotion={editingPromotion} onSave={handleSave} onClose={() => setIsModalOpen(false)} isSaving={isSaving} />}
        </div>
    );
};

export default PromotionsManagement;