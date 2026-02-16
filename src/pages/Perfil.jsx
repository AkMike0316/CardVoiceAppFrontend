import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import CreateCardModal from '../components/CreateCardModal';
import UpgradeModal from '../components/UpgradeModal';
import RelaySimulator from '../components/RelaySimulator';
import TelegramStickyButton from '../components/TelegramStickyButton';
import StorageBar from '../components/StorageBar';
import {
    Settings as SettingsIcon,
    PlusCircle,
    LayoutGrid,
    Camera,
    Loader2,
    Zap,
    Crown,
    Play,
    Heart
} from 'lucide-react';

const Perfil = () => {
    const { user, favorites, updateUser } = useAuth();
    const fileInputRef = useRef(null);
    const [activeTab, setActiveTab] = useState('mismo');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [userCards, setUserCards] = useState([]);
    const [loadingCards, setLoadingCards] = useState(true);
    const [cardToEdit, setCardToEdit] = useState(null);

    // Estados para modo de selección de Telegram
    const [isSelecting, setIsSelecting] = useState(false);
    const [selectedCards, setSelectedCards] = useState([]);
    const [userResources, setUserResources] = useState([]);
    const [favoriteCards, setFavoriteCards] = useState([]);
    const [showSimulator, setShowSimulator] = useState(false);

    // Filtrar tarjetas según pestaña activa
    const filteredCards = activeTab === 'mismo' 
        ? userCards // Mis creaciones
        : favoriteCards; // Tarjetas marcadas como favoritas (completas)

    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

    // Cargar tarjetas y recursos al montar el componente
    useEffect(() => {
        fetchData();
    }, []);

    // Refrescar favoritos cuando el estado global de favoritos cambia
    useEffect(() => {
        if (activeTab === 'favoritos') {
            fetchData();
        }
    }, [favorites, activeTab]);

    const fetchData = async () => {
        setLoadingCards(true);
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            // Fetch tarjetas del usuario y favoritos en paralelo
            const [cardsRes, favoritesRes] = await Promise.all([
                fetch(`${API_BASE}/api/cards/user`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE}/api/cards/favorites`, { headers: { 'Authorization': `Bearer ${token}` } })
            ]);

            if (cardsRes.ok) {
                const cardsData = await cardsRes.json();
                const cards = Array.isArray(cardsData) ? cardsData : (cardsData.cards || []);
                setUserCards(cards);
            }
            if (favoritesRes.ok) {
                const favoritesData = await favoritesRes.json();
                const favoriteCards = Array.isArray(favoritesData) ? favoritesData : (favoritesData.cards || []);
                setFavoriteCards(favoriteCards);
            }
        } catch (err) {
            console.error("Error fetching data:", err);
        } finally {
            setLoadingCards(false);
        }
    };

    const handleAvatarClick = () => fileInputRef.current?.click();

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploadingAvatar(true);
        // ... lógica de subida de avatar ...
        setUploadingAvatar(false);
    };

    // Funciones para modo de selección de Telegram
    const toggleSelectionMode = () => {
        setIsSelecting(!isSelecting);
        setSelectedCards([]);
    };

    const toggleCardSelection = (card) => {
        setSelectedCards(prev => {
            const isSelected = prev.some(selected => selected.id === card.id);
            if (isSelected) {
                return prev.filter(selected => selected.id !== card.id);
            } else {
                return [...prev, card];
            }
        });
    };

    const handleScheduleReminder = async (reminderData) => {
        try {
            const token = localStorage.getItem('token');
            
            // Debug: Check if token exists
            if (!token) {
                console.error('❌ No token found in localStorage');
                alert('❌ Error: No hay sesión activa. Por favor inicia sesión.');
                return;
            }
            
            console.log('🔍 Debug - Sending reminder data:', {
                cards: reminderData.selectedCards,
                telegramAccount: reminderData.telegramAccount,
                scheduleTime: reminderData.scheduleTime
            });
            
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/reminders/batch/schedule-batch`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    cards: reminderData.selectedCards,
                    telegramAccount: reminderData.telegramAccount,
                    scheduleTime: reminderData.scheduleTime,
                    repetitions: reminderData.repetitions,
                    interval: reminderData.interval,
                    intervalHours: reminderData.intervalHours,
                    reminderTime: reminderData.reminderTime,
                    useServerCredentials: reminderData.useServerCredentials
                })
            });

            console.log('🔍 Debug - Response status:', response.status);

            if (response.ok) {
                const result = await response.json();
                console.log('✅ Success:', result);
                alert('✅ Recordatorios programados exitosamente');
                setIsSelecting(false);
                setSelectedCards([]);
            } else {
                const errorData = await response.json();
                console.error('❌ Error response:', errorData);
                alert(`❌ Error: ${errorData.error || 'Error al programar recordatorios'}`);
            }
        } catch (error) {
            console.error('❌ Network error:', error);
            alert('❌ Error de conexión al programar recordatorios');
        }
    };

    const handleDeleteCard = async (cardId) => {
        if (!confirm('¿Estás seguro de que quieres eliminar esta tarjeta?')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE}/api/cards/${cardId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                alert('Tarjeta eliminada exitosamente');
                setUserCards(prev => prev.filter(card => card.id !== cardId));
            } else {
                const data = await response.json();
                alert(data.error || 'Error al eliminar tarjeta');
            }
        } catch (error) {
            alert('Error de conexión');
        }
    };

    const handleSaveCard = async (formData) => {
        try {
            const token = localStorage.getItem('token');
            const isEdit = !!cardToEdit;
            const url = isEdit ? `${API_BASE}/api/cards/${cardToEdit.id}` : `${API_BASE}/api/cards`;
            const method = isEdit ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (response.ok) {
                alert(isEdit ? 'Tarjeta actualizada exitosamente' : 'Tarjeta creada exitosamente');
                fetchData(); // Refresh cards list
                setCardToEdit(null); // Clear edit data
            } else {
                const data = await response.json();
                alert(data.error || `Error al ${isEdit ? 'actualizar' : 'crear'} tarjeta`);
            }
        } catch (error) {
            alert('Error de conexión al guardar tarjeta');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            {/* Cabecera de Perfil */}
            <div className="bg-white border-b px-4 py-8">
                <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-6">
                    <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
                        <div className="w-24 h-24 rounded-full bg-slate-100 overflow-hidden border-4 border-white shadow-lg">
                            {user?.avatar_url ? (
                                <img src={user.avatar_url} alt="Profile" className="w-full h-full object-contain" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400">
                                    <Camera size={32} />
                                </div>
                            )}
                        </div>
                        {uploadingAvatar && (
                            <div className="absolute inset-0 bg-white/60 rounded-full flex items-center justify-center">
                                <Loader2 className="animate-spin text-blue-600" />
                            </div>
                        )}
                        <input type="file" ref={fileInputRef} className="hidden" onChange={handleAvatarChange} accept="image/*" />
                    </div>

                    <div className="flex-1 text-center md:text-left">
                        <h1 className="text-2xl font-bold text-slate-900">{user?.username || 'Usuario'}</h1>
                        <p className="text-slate-500">{user?.email}</p>
                        <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-3">
                            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium flex items-center gap-1">
                                <Zap size={12} /> {user?.role || 'User'}
                            </span>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        {/* Botón de Telegram Simulator - TEMPORALMENTE DESACTIVADO */}
                        {/* <button
                            onClick={() => setShowSimulator(!showSimulator)}
                            className="p-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition"
                            title="Telegram Simulator"
                        >
                            <Zap size={20} />
                        </button> */}
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-4">
                {showSimulator && <RelaySimulator cards={userCards} />}

                {/* Storage Bar */}
                <div className="mb-6">
                    <StorageBar />
                </div>

                {/* Tabs for Mis Cards and Mis Favoritos */}
                <div className="flex border-b border-slate-200 mb-6">
                    <button
                        onClick={() => setActiveTab('mismo')}
                        className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                            activeTab === 'mismo'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        Mis Cards
                    </button>
                    <button
                        onClick={() => setActiveTab('favoritos')}
                        className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                            activeTab === 'favoritos'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        Mis Favoritos
                    </button>
                </div>

                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-slate-800">
                        {activeTab === 'mismo' ? 'My Cards' : 'My Favorites'}
                    </h2>
                    {activeTab === 'mismo' && (
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                        >
                            <PlusCircle size={20} /> Create Card
                        </button>
                    )}
                </div>
                
                {loadingCards ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader2 className="animate-spin text-slate-400" size={32} />
                    </div>
                ) : (
                    <>
                        {filteredCards.length === 0 && activeTab === 'favoritos' ? (
                            <div className="flex flex-col items-center justify-center h-64 text-center">
                                <Heart className="text-slate-300 mb-4" size={48} />
                                <h3 className="text-lg font-semibold text-slate-600 mb-2">
                                    Aún no tienes favoritos
                                </h3>
                                <p className="text-slate-500 mb-4">
                                    ¡Explora tarjetas y guarda las que te gusten!
                                </p>
                                <button
                                    onClick={() => window.location.href = '/'}
                                    className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                                >
                                    Explorar Tarjetas
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {(filteredCards || []).map(card => (
                                    card && <Card
                                        key={card.id}
                                        data={card}
                                        isSelectionMode={isSelecting}
                                        isSelected={selectedCards.some(selected => selected.id === card.id)}
                                        onToggleSelection={toggleCardSelection}
                                        onCardEdit={activeTab === 'mismo' ? (cardData) => { setCardToEdit(cardData); setIsModalOpen(true); } : null}
                                        onCardDeleted={activeTab === 'mismo' ? (cardId) => handleDeleteCard(cardId) : null}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Modales */}
            {isModalOpen && (
                <CreateCardModal
                    isOpen={isModalOpen}
                    onClose={() => { setIsModalOpen(false); setCardToEdit(null); }}
                    onSave={handleSaveCard}
                    editData={cardToEdit}
                />
            )}
        </div>
    );
};

export default Perfil;