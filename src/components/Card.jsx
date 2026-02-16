import { useState } from 'react';
import {
    Volume2, Heart, Info, Share2, Edit, Trash2,
    ChevronLeft, ChevronRight, Check, Image as ImageIcon
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';

const Card = ({ data, onCardDeleted, onCardEdit, isSelectionMode, isSelected, onToggleSelection }) => {
    const { user, favorites, toggleFavorite } = useAuth();
    const {
        id, title, description, meaning, example,
        grammatical_category, ipa_transcription,
        image_url, image_url_2, image_url_3, image_url_4, image_url_5,
        userId, extra_definitions
    } = data;

    // Dentro de Card.jsx
    const displayImages = [
        data.image_url,
        data.image_url_2,
        data.image_url_3,
        data.image_url_4,
        data.image_url_5
    ].filter(url => url && url.trim() !== ""); // Solo las que tienen contenido

    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [showAllDefinitions, setShowAllDefinitions] = useState(false);

    // Funciones de navegación
    const nextImage = (e) => {
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev + 1) % displayImages.length);
    };

    const prevImage = (e) => {
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev - 1 + displayImages.length) % displayImages.length);
    };

    // Preparar definiciones para mostrar
    let parsedDefinitions;
    try {
        // Parsear extra_definitions si viene como string JSON
        parsedDefinitions = extra_definitions ? 
            (typeof extra_definitions === 'string' ? JSON.parse(extra_definitions) : extra_definitions) 
            : null;
    } catch (error) {
        console.error('Error parsing extra_definitions:', error);
        parsedDefinitions = null;
    }

    const allDefinitions = parsedDefinitions && Array.isArray(parsedDefinitions) ? parsedDefinitions : [
        {
            category: grammatical_category || 'noun',
            meaning: meaning || '',
            example: example || ''
        }
    ];

    const displayDefinitions = showAllDefinitions ? allDefinitions : allDefinitions.slice(0, 2);

    const getCategoryBadge = (category) => {
        const badges = {
            noun: { text: 'n.', color: 'bg-blue-100 text-blue-800' },
            verb: { text: 'v.', color: 'bg-green-100 text-green-800' },
            adjective: { text: 'adj.', color: 'bg-purple-100 text-purple-800' },
            adverb: { text: 'adv.', color: 'bg-orange-100 text-orange-800' },
            preposition: { text: 'prep.', color: 'bg-yellow-100 text-yellow-800' },
            conjunction: { text: 'conj.', color: 'bg-pink-100 text-pink-800' },
            pronoun: { text: 'pron.', color: 'bg-indigo-100 text-indigo-800' },
            interjection: { text: 'interj.', color: 'bg-red-100 text-red-800' }
        };
        return badges[category] || badges.noun;
    };

    const isFavorite = favorites.includes(id);
    const isOwner = user && user.id === userId;

    const handleFavoriteClick = (e) => {
        e.stopPropagation();
        toggleFavorite(id);
        if (!isFavorite) {
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        }
    };

    return (
        <div
            className={`group relative bg-white rounded-2xl shadow-sm border-2 transition-all duration-300 overflow-hidden ${isSelected ? 'border-blue-500 bg-blue-50/30' : 'border-slate-100 hover:shadow-xl hover:-translate-y-1'
                }`}
            onClick={() => isSelectionMode ? onToggleSelection(data) : null}
        >
            {/* Modo Selección Overlay */}
            {isSelectionMode && (
                <div className={`
                    absolute top-3 left-3 z-30 w-7 h-7 rounded-md border-2 flex items-center justify-center transition-all
                    ${isSelected 
                        ? 'bg-blue-600 border-blue-600 shadow-lg' 
                        : 'bg-white border-slate-300 shadow-md hover:border-blue-400'}
                `}>
                    {isSelected && <Check size={16} className="text-white" strokeWidth={3} />}
                </div>
            )}

            {/* Contenedor de Imagen y Carrusel */}
            <div className="relative aspect-video bg-slate-100 overflow-hidden">
                {displayImages.length > 0 ? (
                    <>
                        <img
                            src={displayImages[currentImageIndex]}
                            alt={title}
                            className="w-full h-full object-contain transition-transform duration-500"
                        />

                        {/* Botones de Navegación (Solo aparecen en Hover si hay más de 1 imagen) */}
                        {displayImages.length > 1 && (
                            <div className="absolute inset-0 flex items-center justify-between p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20">
                                <button
                                    onClick={prevImage}
                                    className="p-1.5 rounded-full bg-white/80 text-slate-800 hover:bg-white shadow-lg transition-transform hover:scale-110 pointer-events-auto z-30"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <button
                                    onClick={nextImage}
                                    className="p-1.5 rounded-full bg-white/80 text-slate-800 hover:bg-white shadow-lg transition-transform hover:scale-110 pointer-events-auto z-30"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        )}

                        {/* Indicador de cantidad (Ej: 1/5) */}
                        {displayImages.length > 1 && (
                            <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/50 text-white text-xs rounded-full backdrop-blur-sm">
                                {currentImageIndex + 1} / {displayImages.length}
                            </div>
                        )}

                        {/* Indicadores de puntos (dots) */}
                        {displayImages.length > 1 && (
                            <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex gap-1.5 z-20">
                                {displayImages.map((_, index) => (
                                    <button
                                        key={index}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setCurrentImageIndex(index);
                                        }}
                                        className={`w-2 h-2 rounded-full transition-all pointer-events-auto z-30 ${index === currentImageIndex
                                            ? 'bg-white w-6'
                                            : 'bg-white/50 hover:bg-white/75'
                                            }`}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                        <ImageIcon size={40} strokeWidth={1} />
                        <span className="text-xs mt-2">Sin imagen</span>
                    </div>
                )}

                {/* Botón Favorito y Edición */}
                <div className="absolute top-3 right-3 flex gap-2">
                    {isOwner && !isSelectionMode && (
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={(e) => { e.stopPropagation(); onCardEdit(data); }}
                                className="p-2 bg-white/90 rounded-full text-slate-600 hover:text-blue-600 shadow-sm"
                            >
                                <Edit size={16} />
                            </button>
                            <button
                                onClick={(e) => { e.stopPropagation(); onCardDeleted(id); }}
                                className="p-2 bg-white/90 rounded-full text-slate-600 hover:text-red-600 shadow-sm"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    )}
                    <button
                        onClick={handleFavoriteClick}
                        className={`p-2 rounded-full shadow-sm transition-all ${isFavorite ? 'bg-red-50' : 'bg-white/90'
                            }`}
                    >
                        <Heart 
                            className={`w-6 h-6 transition-all ${
                                isFavorite 
                                ? 'fill-red-500 text-red-500 scale-110' 
                                : 'text-slate-400 hover:text-red-400'
                            }`}
                            size={18}
                        />
                    </button>
                </div>
            </div>

            {/* Contenido de la Tarjeta */}
            <div className="p-4">
                {/* Header: Título e IPA */}
                <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-xl font-bold text-slate-800">{title}</h3>
                            {ipa_transcription && (
                                <span className="text-sm text-slate-500 font-mono">/{ipa_transcription}/</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Cuerpo: Definiciones Dinámicas */}
                <div className="space-y-3">
                    {displayDefinitions.map((def, index) => {
                        const badge = getCategoryBadge(def.category);
                        return (
                            <div key={index} className="border-l-2 border-slate-200 pl-3 py-2">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className={`text-xs font-semibold px-2 py-1 rounded ${badge.color}`}>
                                        {badge.text}
                                    </span>
                                </div>
                                <p className="text-slate-700 font-medium mb-1">{def.meaning}</p>
                                {def.example && (
                                    <p className="text-slate-600 text-sm italic">"{def.example}"</p>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Botón "Ver más" si hay más de 2 definiciones */}
                {allDefinitions.length > 2 && (
                    <button
                        onClick={() => setShowAllDefinitions(!showAllDefinitions)}
                        className="text-blue-600 text-sm font-medium hover:text-blue-700 transition-colors"
                    >
                        {showAllDefinitions ? 'Ver menos' : 'Ver más'}
                    </button>
                )}

                {/* ... (Resto de tu código de descripción y botones de Escuchar/Compartir) */}
            </div>
        </div>
    );
};

export default Card;