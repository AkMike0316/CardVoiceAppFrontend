import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Card from '../components/Card';
import CreateCardModal from '../components/CreateCardModal';
import TelegramStickyButton from '../components/TelegramStickyButton';
import { useAuth } from '../context/AuthContext';
import { Send } from 'lucide-react';

const Home = () => {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Estados para modo de selección de Telegram
    const [isSelecting, setIsSelecting] = useState(false);
    const [selectedCards, setSelectedCards] = useState([]);

    // Función para enviar tarjeta a Telegram
    const handleSendToTelegram = async (card) => {
        if (!user) {
            alert('You must be logged in to send cards to Telegram');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/telegram/send-card`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    userId: user.id,
                    cardId: card.id
                })
            });

            const data = await response.json();
            if (response.ok) {
                alert('Card sent to Telegram successfully!');
            } else {
                alert('Error sending card: ' + data.error);
            }
        } catch (error) {
            alert('Error sending card to Telegram');
        }
    };

    const fetchPublicCards = async (search = '') => {
        try {
            setLoading(true);
            const url = search
                ? `${import.meta.env.VITE_API_URL}/api/cards/public?search=${encodeURIComponent(search)}`
                : `${import.meta.env.VITE_API_URL}/api/cards/public`;

            const response = await fetch(url);
            const data = await response.json();

            if (response.ok) {
                setCards(Array.isArray(data) ? data : data.cards || []);
            } else {
                setError('Error al cargar tarjetas públicas');
            }
        } catch (error) {
            setError('Error de conexión');
            console.error('Error fetching public cards:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Obtener el término de búsqueda de la URL
        const urlSearch = searchParams.get('search') || '';
        fetchPublicCards(urlSearch);
    }, [searchParams]);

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
                    scheduleTime: reminderData.scheduleTime
                })
            });

            console.log('🔍 Debug - Response status:', response.status);
            console.log('🔍 Debug - Response headers:', response.headers);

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

    const handleSaveCard = async (formData) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cards`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (response.ok) {
                alert('Tarjeta creada exitosamente');
                fetchPublicCards(); // Refresh cards list
            } else {
                const data = await response.json();
                alert(data.error || 'Error al crear tarjeta');
            }
        } catch (error) {
            alert('Error de conexión al crear tarjeta');
        }
    };

    // Escuchar eventos de búsqueda del navbar
    useEffect(() => {
        const handleSearchEvent = (event) => {
            const searchValue = event.detail;
            fetchPublicCards(searchValue);

            // Actualizar la URL sin recargar la página
            const newSearchParams = new URLSearchParams(searchParams);
            if (searchValue) {
                newSearchParams.set('search', searchValue);
            } else {
                newSearchParams.delete('search');
            }
            setSearchParams(newSearchParams);
        };

        window.addEventListener('search', handleSearchEvent);
        return () => window.removeEventListener('search', handleSearchEvent);
    }, [searchParams]);

    if (loading) {
        return (
            <main className="max-w-7xl mx-auto p-6">
                <div className="flex justify-center items-center h-64">
                    <div className="text-slate-500">Loading cards...</div>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="max-w-7xl mx-auto p-6">
                <div className="flex justify-center items-center h-64">
                    <div className="text-red-500">{error}</div>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <header className="mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1">
                        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900">Explore Public Cards</h1>
                        <p className="text-sm md:text-base text-slate-500">Learn new concepts created by community.</p>
                    </div>

                    {/* Paginación Simple */}
                    <div className="flex items-center gap-2">
                        <button className="px-3 py-2 text-sm border rounded-lg hover:bg-slate-50 text-slate-600">previous</button>
                        <span className="text-sm font-medium">Página 1 de 10</span>
                        <button className="px-3 py-2 text-sm border rounded-lg hover:bg-slate-50 text-slate-600">Next</button>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="px-3 py-2 text-sm border rounded-lg hover:bg-slate-50 text-slate-600"
                        >
                            Crear Tarjeta
                        </button>
                    </div>
                </header>

                {/* Grid de Tarjetas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                    {cards.map(card => (
                        <Card
                            key={card.id}
                            data={card}
                            isSelectionMode={isSelecting}
                            isSelected={selectedCards.some(selected => selected.id === card.id)}
                            onToggleSelection={toggleCardSelection}
                        />
                    ))}
                </div>

                {/* Botón Sticky de Telegram */}
                {user && (
                    <TelegramStickyButton
                        cards={cards}
                        isSelectionMode={isSelecting}
                        selectedCards={selectedCards}
                        onSelectionModeToggle={toggleSelectionMode}
                        onScheduleReminder={handleScheduleReminder}
                    />
                )}

                <CreateCardModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveCard}
                />
            </div>
        </main>
    );
};

export default Home;
