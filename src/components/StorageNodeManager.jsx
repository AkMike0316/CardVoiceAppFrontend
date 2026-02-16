import React, { useState, useEffect } from 'react';
import { Plus, Server, Database, Activity, ToggleLeft, ToggleRight, Edit, Trash2, Cloud, Mail, Send } from 'lucide-react';

const StorageNodeManager = () => {
    const [nodes, setNodes] = useState([]);
    const [summary, setSummary] = useState({
        totalCapacityGB: 0,
        totalUsageGB: 0,
        activeNodes: 0,
        totalNodes: 0
    });
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingNode, setEditingNode] = useState(null);

    // Load nodes from API
    useEffect(() => {
        fetchNodes();
    }, []);

    const fetchNodes = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/system/credentials`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                setNodes(data.data);
                setSummary(data.summary);
            }
        } catch (error) {
            console.error('Error fetching nodes:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleNode = async (nodeId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/system/credentials/${nodeId}/toggle`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                fetchNodes(); // Refresh data
            }
        } catch (error) {
            console.error('Error toggling node:', error);
        }
    };

    const deleteNode = async (nodeId) => {
        if (!confirm('¿Estás seguro de eliminar este nodo? Esta acción no se puede deshacer.')) {
            return;
        }
        
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/system/credentials/${nodeId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                fetchNodes(); // Refresh data
            }
        } catch (error) {
            console.error('Error deleting node:', error);
        }
    };

    const getServiceIcon = (serviceType) => {
        switch (serviceType) {
            case 'cloudinary': return <Cloud className="text-blue-500" size={20} />;
            case 'resend': return <Mail className="text-purple-500" size={20} />;
            case 'telegram': return <Send className="text-green-500" size={20} />;
            default: return <Server className="text-slate-500" size={20} />;
        }
    };

    const getServiceColor = (serviceType) => {
        switch (serviceType) {
            case 'cloudinary': return 'bg-blue-50 border-blue-200';
            case 'resend': return 'bg-purple-50 border-purple-200';
            case 'telegram': return 'bg-green-50 border-green-200';
            default: return 'bg-slate-50 border-slate-200';
        }
    };

    const getUsageColor = (percentage) => {
        if (percentage >= 90) return 'bg-red-500';
        if (percentage >= 75) return 'bg-orange-500';
        if (percentage >= 50) return 'bg-yellow-500';
        return 'bg-green-500';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header with Summary */}
            <div className="bg-white rounded-xl p-6 shadow-sm border">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <Database className="text-blue-600" size={24} />
                            Nodos de Almacenamiento (Cloudinary)
                        </h2>
                        <p className="text-slate-600 mt-1">Gestiona múltiples cuentas de Cloudinary para expandir capacidad</p>
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Plus size={16} />
                        Agregar Nuevo Nodo
                    </button>
                </div>

                {/* System Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-slate-50 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                            <Database className="text-blue-500" size={16} />
                            <span className="text-sm font-medium text-slate-700">Capacidad Total</span>
                        </div>
                        <p className="text-2xl font-bold text-slate-900">{summary.totalCapacityGB} GB</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                            <Activity className="text-orange-500" size={16} />
                            <span className="text-sm font-medium text-slate-700">Uso Total</span>
                        </div>
                        <p className="text-2xl font-bold text-slate-900">{summary.totalUsageGB} GB</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                            <Server className="text-green-500" size={16} />
                            <span className="text-sm font-medium text-slate-700">Nodos Activos</span>
                        </div>
                        <p className="text-2xl font-bold text-slate-900">{summary.activeNodes}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                            <Database className="text-slate-500" size={16} />
                            <span className="text-sm font-medium text-slate-700">Total Nodos</span>
                        </div>
                        <p className="text-2xl font-bold text-slate-900">{summary.totalNodes}</p>
                    </div>
                </div>
            </div>

            {/* Nodes List */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200">
                    <h3 className="text-lg font-semibold text-slate-900">Nodos Configurados</h3>
                </div>
                
                <div className="divide-y divide-slate-200">
                    {nodes.map((node) => {
                        const usagePercentage = node.capacity_limit > 0 ? (node.current_usage / node.capacity_limit) * 100 : 0;
                        
                        return (
                            <div key={node.id} className="p-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className={`p-2 rounded-lg border ${getServiceColor(node.service_type)}`}>
                                                {getServiceIcon(node.service_type)}
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-slate-900">{node.node_name}</h4>
                                                <p className="text-sm text-slate-600 capitalize">{node.service_type}</p>
                                                {node.is_primary && (
                                                    <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full mt-1">
                                                        Primario
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Usage Bar for Storage Nodes */}
                                        {node.service_type === 'cloudinary' && (
                                            <div className="mt-4">
                                                <div className="flex justify-between text-sm text-slate-600 mb-2">
                                                    <span>{node.current_usage.toFixed(2)} MB usados</span>
                                                    <span>{node.capacity_limit} MB totales</span>
                                                </div>
                                                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                                                    <div 
                                                        className={`h-full transition-all duration-300 ${getUsageColor(usagePercentage)}`}
                                                        style={{ width: `${Math.min(usagePercentage, 100)}%` }}
                                                    ></div>
                                                </div>
                                                <p className="text-xs text-slate-500 mt-1">
                                                    {usagePercentage.toFixed(1)}% utilizado
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 ml-4">
                                        <button
                                            onClick={() => toggleNode(node.id)}
                                            className={`p-2 rounded-lg transition-colors ${
                                                node.is_active 
                                                    ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                                                    : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                            }`}
                                            title={node.is_active ? 'Desactivar nodo' : 'Activar nodo'}
                                        >
                                            {node.is_active ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                                        </button>
                                        
                                        <button
                                            onClick={() => setEditingNode(node)}
                                            className="p-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors"
                                            title="Editar nodo"
                                        >
                                            <Edit size={16} />
                                        </button>
                                        
                                        {!node.is_primary && (
                                            <button
                                                onClick={() => deleteNode(node.id)}
                                                className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                                                title="Eliminar nodo"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Add/Edit Modal */}
            {(showAddModal || editingNode) && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6">
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">
                            {editingNode ? 'Editar Nodo' : 'Agregar Nuevo Nodo'}
                        </h3>
                        
                        <NodeForm 
                            node={editingNode}
                            onSave={() => {
                                setShowAddModal(false);
                                setEditingNode(null);
                                fetchNodes();
                            }}
                            onCancel={() => {
                                setShowAddModal(false);
                                setEditingNode(null);
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

// Node Form Component
const NodeForm = ({ node, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        service_type: node?.service_type || 'cloudinary',
        node_name: node?.node_name || '',
        credentials: node?.credentials || {},
        capacity_limit: node?.capacity_limit || 1536
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            const token = localStorage.getItem('token');
            const url = node 
                ? `${import.meta.env.VITE_API_URL}/api/system/credentials/${node.id}`
                : `${import.meta.env.VITE_API_URL}/api/system/credentials`;
            
            const method = node ? 'PUT' : 'POST';
            
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            
            if (response.ok) {
                onSave();
            } else {
                const error = await response.json();
                alert(`Error: ${error.error}`);
            }
        } catch (error) {
            console.error('Error saving node:', error);
            alert('Error al guardar el nodo');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                    Tipo de Servicio
                </label>
                <select
                    value={formData.service_type}
                    onChange={(e) => setFormData(prev => ({ ...prev, service_type: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                    <option value="cloudinary">Cloudinary (Almacenamiento)</option>
                    <option value="resend">Resend (Email)</option>
                    <option value="telegram">Telegram (Bot)</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                    Nombre del Nodo
                </label>
                <input
                    type="text"
                    value={formData.node_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, node_name: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Ej: Cloudinary Principal"
                    required
                />
            </div>

            {formData.service_type === 'cloudinary' && (
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                        Límite de Capacidad (MB)
                    </label>
                    <input
                        type="number"
                        value={formData.capacity_limit}
                        onChange={(e) => setFormData(prev => ({ ...prev, capacity_limit: parseInt(e.target.value) }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder="1536"
                        min="512"
                        max="10240"
                    />
                </div>
            )}

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                    Credenciales (JSON)
                </label>
                <textarea
                    value={JSON.stringify(formData.credentials, null, 2)}
                    onChange={(e) => {
                        try {
                            const credentials = JSON.parse(e.target.value);
                            setFormData(prev => ({ ...prev, credentials }));
                        } catch (error) {
                            // Invalid JSON, don't update
                        }
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                    rows={6}
                    placeholder='{"cloud_name": "...", "api_key": "...", "api_secret": "..."}'
                    required
                />
            </div>

            <div className="flex gap-3 pt-4">
                <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors"
                >
                    {node ? 'Actualizar' : 'Agregar'}
                </button>
            </div>
        </form>
    );
};

export default StorageNodeManager;
