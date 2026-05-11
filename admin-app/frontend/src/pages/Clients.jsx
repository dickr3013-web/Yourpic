import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, Search, Shield, ShieldOff, Mail, Phone, Trash2 } from 'lucide-react';
import Skeleton from '../components/Skeleton';

const AdminClients = () => {
    const { api } = useAuth();
    // Initialize from cache if possible
    const [clients, setClients] = useState(() => {
        const cached = localStorage.getItem('admin_clients');
        return cached ? JSON.parse(cached) : [];
    });
    const [loading, setLoading] = useState(!clients.length);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchClients = async () => {
            if (!clients.length) setLoading(true);
            try {
                const res = await api.get('/admin/clients');
                if (Array.isArray(res.data)) {
                    setClients(res.data);
                    localStorage.setItem('admin_clients', JSON.stringify(res.data));
                }
            } catch (err) {
                console.error("Error fetching clients:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchClients();
    }, [api]);

    const toggleBlock = async (userId, currentStatus) => {
        try {
            await api.patch(`/admin/clients/${userId}/moderate?is_active=${!currentStatus}`);
            setClients(clients.map(c => c.id === userId ? { ...c, is_active: !currentStatus } : c));
        } catch (err) {
            console.error("Error moderating client:", err);
        }
    };

    const handleDeleteClient = async (userId) => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce client ? Toutes ses données (projets, photos, commandes) seront définitivement effacées.")) return;

        try {
            await api.delete(`/admin/clients/${userId}`);
            setClients(clients.filter(c => c.id !== userId));
        } catch (err) {
            console.error("Error deleting client:", err);
            alert("Erreur lors de la suppression du client.");
        }
    };

    const filteredClients = clients.filter(c =>
        (c.full_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.unique_code || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.email || "").toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fade-in">
            <div style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Annuaire Clients</h2>
                <div style={{ position: 'relative', width: '350px' }}>
                    <Search style={{ position: 'absolute', left: '16px', top: '12px', color: '#94a3b8' }} size={20} />
                    <input
                        type="text"
                        placeholder="Rechercher par nom ou code..."
                        className="form-input"
                        style={{ paddingLeft: '48px' }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="glass-card">
                <table>
                    <thead>
                        <tr>
                            <th>IDENTITÉ</th>
                            <th>CODE UNIQUE</th>
                            <th>CONTACT</th>
                            <th>STATUT COMPTE</th>
                            <th>DERNIÈRE ACTIVITÉ</th>
                            <th>ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && clients.length === 0 ? (
                            [...Array(5)].map((_, i) => (
                                <tr key={i}>
                                    <td><Skeleton variant="text" /></td>
                                    <td><Skeleton variant="text" className="w-20" /></td>
                                    <td><Skeleton variant="text" /></td>
                                    <td><Skeleton variant="text" className="w-16" /></td>
                                    <td><Skeleton variant="text" /></td>
                                    <td><Skeleton variant="circle" style={{ width: '32px', height: '32px' }} /></td>
                                </tr>
                            ))
                        ) : (
                            filteredClients.map(client => (
                                <tr key={client.id}>
                                    <td style={{ minWidth: '200px' }}>
                                        <div style={{ fontWeight: 800 }}>{client.full_name || 'Sans nom'}</div>
                                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                            Inscrit le {client.created_at && !isNaN(new Date(client.created_at).getTime())
                                                ? new Date(client.created_at).toLocaleDateString()
                                                : 'Date inconnue'}
                                        </div>
                                    </td>
                                    <td><span className="badge badge-info">{client.unique_code}</span></td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                            <Mail size={14} color="#94a3b8" />
                                            <span style={{ fontSize: '0.9rem' }}>{client.email}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Phone size={14} color="#94a3b8" />
                                            <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>{client.phone || 'N/A'}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`badge ${!client.is_active ? 'badge-danger' : 'badge-success'}`}>
                                            {!client.is_active ? 'Bloqué' : 'Actif'}
                                        </span>
                                    </td>
                                    <td style={{ color: '#64748b' }}>
                                        {client.last_login ? new Date(client.last_login).toLocaleDateString() : 'Jamais'}
                                    </td>
                                    <td>
                                        <button
                                            onClick={() => toggleBlock(client.id, client.is_active)}
                                            className="btn btn-ghost"
                                            style={{
                                                color: client.is_active ? '#ef4444' : '#10b981',
                                                padding: '8px',
                                                borderRadius: '12px'
                                            }}
                                            title={client.is_active ? "Bloquer" : "Débloquer"}
                                        >
                                            {client.is_active ? <ShieldOff size={20} /> : <Shield size={20} />}
                                        </button>
                                        <button
                                            onClick={() => handleDeleteClient(client.id)}
                                            className="btn btn-ghost"
                                            style={{
                                                color: '#ef4444',
                                                padding: '8px',
                                                borderRadius: '12px',
                                                marginLeft: '8px'
                                            }}
                                            title="Supprimer définitivement"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
                {filteredClients.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
                        Aucun client trouvé.
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminClients;
