import React, { useState, useEffect } from 'react';
import { User } from '../../../types';
import { api } from '../../../services/api';

const UserFormModal: React.FC<{
    user: Partial<User> | null;
    roles: {id: number, name: string}[];
    onSave: (user: Partial<User>) => void;
    onClose: () => void;
    isSaving: boolean;
}> = ({ user, roles, onSave, onClose, isSaving }) => {
    const [formData, setFormData] = useState<Partial<User>>({
        firstName: '',
        lastName: '',
        email: '',
        roleId: roles[0]?.id,
        ...user
    });

    useEffect(() => {
        if (user) {
            setFormData({ ...user });
        }
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const finalValue = name === 'roleId' ? parseInt(value, 10) : value;
        setFormData(prev => ({ ...prev, [name]: finalValue }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl max-w-md w-full relative animate-fade-in-up">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <form onSubmit={handleSubmit} className="p-6">
                    <h2 className="text-xl font-bold mb-4">{user?.id ? 'Editar' : 'Añadir'} Usuario</h2>
                    <div className="space-y-4">
                        <input type="text" name="firstName" value={formData.firstName || ''} onChange={handleChange} placeholder="Nombres" className="w-full p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" required />
                        <input type="text" name="lastName" value={formData.lastName || ''} onChange={handleChange} placeholder="Apellidos" className="w-full p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" required />
                        <input type="email" name="email" value={formData.email || ''} onChange={handleChange} placeholder="Email" className="w-full p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" required />
                        <select name="roleId" value={formData.roleId} onChange={handleChange} className="w-full p-2 border rounded bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" required>
                            {roles.map(role => (
                                <option key={role.id} value={role.id}>{role.name}</option>
                            ))}
                        </select>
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


const UserManagement: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [roles, setRoles] = useState<{id: number, name: string}[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchInitialData = async () => {
            setLoading(true);
            try {
                const [userData, roleData] = await Promise.all([api.getUsers(), api.getUserRoles()]);
                setUsers(userData);
                setRoles(roleData);
            } catch (error) {
                console.error(error);
                alert('Error al cargar datos iniciales.');
            } finally {
                setLoading(false);
            }
        };
        fetchInitialData();
    }, []);

    const handleEdit = (user: User) => {
        setEditingUser(user);
        setIsModalOpen(true);
    };

    const handleDelete = async (userId: string) => {
        if (window.confirm('¿Está seguro de que desea eliminar este usuario? Esta acción no se puede deshacer.')) {
            try {
                await api.deleteUser(userId);
                setUsers(prevUsers => prevUsers.filter(u => u.id !== userId));
            } catch (error: any) {
                if (error.code === '23503') {
                    alert('Error: No se puede eliminar el usuario porque está asociado a registros de alquileres. Por favor, reasigne sus alquileres o contáctese con soporte.');
                } else {
                     alert('Error al eliminar el usuario: ' + error.message);
                }
            }
        }
    };

    const handleSave = async (user: Partial<User>) => {
        setIsSaving(true);
        try {
            if (user.id) {
                const updatePayload = {
                    nombres: user.firstName!,
                    apellidos: user.lastName!,
                    correo: user.email!,
                    id_tipo_usuario: Number(user.roleId!),
                };
                const updatedUser = await api.updateUser(user.id, updatePayload);
                setUsers(prevUsers => prevUsers.map(u => u.id === updatedUser.id ? updatedUser : u));
            } else {
                alert("La creación de nuevos usuarios debe gestionarse a través del formulario de registro estándar.");
            }
            setIsModalOpen(false);
            setEditingUser(null);
        } catch (error: any) {
            alert('Error al guardar el usuario: ' + error.message);
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) return <p>Cargando usuarios...</p>;

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Gestión de Usuarios</h3>
                <button 
                    disabled
                    title="Crear usuarios desde el panel no está habilitado"
                    className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:bg-gray-400 cursor-not-allowed">
                    Añadir Usuario
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-neutral">
                    <thead className="bg-neutral-light">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-neutral">
                        {users.map(user => (
                            <tr key={user.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.role}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                    <button onClick={() => handleEdit(user)} className="text-indigo-600 hover:text-indigo-900 p-1">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                                    </button>
                                    <button onClick={() => handleDelete(user.id)} className="text-red-600 hover:text-red-900 p-1">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {isModalOpen && <UserFormModal user={editingUser} roles={roles} onSave={handleSave} onClose={() => setIsModalOpen(false)} isSaving={isSaving} />}
        </div>
    );
};

export default UserManagement;