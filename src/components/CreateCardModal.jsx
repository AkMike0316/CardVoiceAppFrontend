import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Trash2, Camera, Image as ImageIcon, AlertCircle } from 'lucide-react';

const CreateCardModal = ({ isOpen, onClose, onSave, editData }) => {
    const fileInputRef = useRef(null);
    const [previews, setPreviews] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        ipa_transcription: '',
        grammatical_categories: [],
        definitions: [{ category: 'noun', meaning: '', example: '' }],
        images: [], // Aquí se guardan los archivos reales
        is_public: 0
    });

    useEffect(() => {
        if (editData) {
            // Parsear extra_definitions si viene como string JSON
            let parsedDefinitions;
            try {
                parsedDefinitions = editData.extra_definitions ? 
                    (typeof editData.extra_definitions === 'string' ? JSON.parse(editData.extra_definitions) : editData.extra_definitions) 
                    : null;
            } catch (error) {
                console.error('Error parsing extra_definitions:', error);
                parsedDefinitions = null;
            }

            // Recolectar URLs de imágenes existentes
            const existingImages = [
                editData.image_url,
                editData.image_url_2,
                editData.image_url_3,
                editData.image_url_4,
                editData.image_url_5
            ].filter(url => url && url.trim() !== "");

            setFormData({
                ...editData,
                definitions: parsedDefinitions && Array.isArray(parsedDefinitions) ? parsedDefinitions : [{
                    category: editData.grammatical_category || 'noun',
                    meaning: editData.meaning || '',
                    example: editData.example || ''
                }],
                grammatical_categories: editData.grammatical_categories || [],
                images: [] // Las imágenes existentes se manejan como URLs, no como archivos
            });

            // Cargar previsualizaciones de imágenes existentes
            if (existingImages.length > 0) {
                setPreviews(existingImages);
            }
        } else {
            // Resetear formulario cuando no hay editData
            setFormData({
                title: '',
                ipa_transcription: '',
                grammatical_categories: [],
                definitions: [{ category: 'noun', meaning: '', example: '' }],
                images: [],
                is_public: 0
            });
            setPreviews([]);
        }
    }, [editData]);

    const handleFileClick = () => {
        fileInputRef.current.click();
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (formData.images.length + files.length > 5) {
            alert("Máximo 5 imágenes permitidas");
            return;
        }

        const newPreviews = files.map(file => URL.createObjectURL(file));
        setPreviews(prev => [...prev, ...newPreviews]);
        setFormData(prev => ({
            ...prev,
            images: [...prev.images, ...files]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title) return alert("El título es obligatorio");

        const data = new FormData();
        
        // 1. Campos básicos primero
        data.append('title', formData.title);
        data.append('ipa_transcription', formData.ipa_transcription || '');
        data.append('is_public', formData.is_public ? '1' : '0');
        
        // 2. Datos JSON
        data.append('extra_definitions', JSON.stringify(formData.definitions));
        data.append('grammatical_categories', JSON.stringify(formData.grammatical_categories));
        
        // 3. Si estamos editando, incluir las URLs de imágenes existentes de Cloudinary
        if (editData) {
            const existingImages = [
                editData.image_url,
                editData.image_url_2,
                editData.image_url_3,
                editData.image_url_4,
                editData.image_url_5
            ].filter(url => url && url.trim() !== "");
            
            data.append('existing_images', JSON.stringify(existingImages));
        }
        
        // 4. Archivos de imagen nuevos (últimos para asegurar orden correcto)
        formData.images.forEach((file) => {
            data.append('images', file);
        });

        // Validar que onSave exista antes de llamar
        if (typeof onSave === 'function') {
            await onSave(data); // Esperar a que la operación de guardado complete
            onClose(); // Cerrar modal después de enviar
        } else {
            console.error('Error: onSave no es una función');
        }
    };

    const removePreview = (index) => {
        setPreviews(prev => prev.filter((_, i) => i !== index));
        setFormData(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
    };

    const handleAddDefinition = () => {
        setFormData(prev => ({
            ...prev,
            definitions: [...prev.definitions, { category: 'noun', meaning: '', example: '' }]
        }));
    };

    const handleRemoveDefinition = (index) => {
        setFormData(prev => ({
            ...prev,
            definitions: prev.definitions.filter((_, i) => i !== index)
        }));
    };

    const handleDefinitionChange = (index, field, value) => {
        const newDefs = [...formData.definitions];
        newDefs[index][field] = value;
        setFormData(prev => ({ ...prev, definitions: newDefs }));
    };

    if (!isOpen) return null;

    const categories = [
        { value: 'noun', label: 'Noun' },
        { value: 'verb', label: 'Verb' },
        { value: 'adjective', label: 'Adj' },
        { value: 'adverb', label: 'Adv' }
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100">
                <div className="p-8">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                            {editData ? 'Edit Card' : 'New Card'}
                        </h2>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-all">
                            <X size={24} className="text-slate-400" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* 1. POSICIÓN 1: ICONO CÁMARA (ABRE EXPLORADOR DE ARCHIVOS) */}
                        <div className="space-y-4">
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                multiple
                                accept="image/*"
                                className="hidden"
                            />
                            <div
                                onClick={handleFileClick}
                                className="flex flex-col items-center justify-center py-6 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 hover:bg-blue-50 hover:border-blue-300 transition-all cursor-pointer group"
                            >
                                <div className="bg-blue-600 p-4 rounded-full text-white shadow-lg shadow-blue-200 mb-3 group-hover:scale-110 transition-transform">
                                    <Camera size={32} />
                                </div>
                                <span className="text-sm font-bold text-slate-600">Upload Images</span>
                                <p className="text-xs text-slate-400 mt-1">Click to browse your photos (Max 5)</p>
                            </div>

                            {/* Previsualización de imágenes seleccionadas */}
                            {previews.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {previews.map((src, idx) => (
                                        <div key={idx} className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                                            <img src={src} alt="preview" className="w-full h-full object-contain" />
                                            <button
                                                type="button"
                                                onClick={() => removePreview(idx)}
                                                className="absolute top-0 right-0 bg-red-500 text-white p-0.5 rounded-bl-md"
                                            >
                                                <X size={12} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* 2. TÍTULO E IPA (FILA) */}
                        <div className="flex gap-4">
                            <div className="flex-[1.5]">
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">Word</label>
                                <input
                                    required
                                    maxLength="100"
                                    placeholder="Enter word..."
                                    className="w-full px-5 py-3 rounded-2xl bg-slate-100 border-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-700"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">IPA</label>
                                <input
                                    maxLength="100"
                                    placeholder="/.../"
                                    className="w-full px-5 py-3 rounded-2xl bg-slate-100 border-none focus:ring-2 focus:ring-blue-500 font-mono text-blue-600"
                                    value={formData.ipa_transcription}
                                    onChange={(e) => setFormData({ ...formData, ipa_transcription: e.target.value })}
                                />
                            </div>
                        </div>


                        {/* 4. BLOQUES DINÁMICOS DE DEFINICIÓN */}
                        <div className="space-y-4 pt-4 border-t border-slate-50">
                            {formData.definitions.map((def, index) => (
                                <div key={index} className="space-y-3 p-5 bg-slate-50 rounded-3xl border border-slate-100 relative">
                                    {index > 0 && (
                                        <button type="button" onClick={() => handleRemoveDefinition(index)}
                                            className="absolute top-4 right-4 text-slate-300 hover:text-red-500">
                                            <Trash2 size={18} />
                                        </button>
                                    )}

                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-black text-blue-600 uppercase bg-blue-100 px-2 py-0.5 rounded-md">Meaning Block {index + 1}</span>
                                        <select
                                            className="bg-transparent text-xs font-bold text-slate-500 outline-none"
                                            value={def.category}
                                            onChange={(e) => handleDefinitionChange(index, 'category', e.target.value)}
                                        >
                                            {categories.map(c => <option key={c.value} value={c.value}>{c.label.toUpperCase()}</option>)}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <textarea
                                            placeholder="Definition..."
                                            className="w-full px-4 py-2 bg-white rounded-xl border-none text-sm shadow-sm resize-none focus:ring-1 focus:ring-blue-100"
                                            rows="2"
                                            value={def.meaning}
                                            onChange={(e) => handleDefinitionChange(index, 'meaning', e.target.value)}
                                        />
                                        <textarea
                                            placeholder="Example sentence..."
                                            className="w-full px-4 py-2 bg-white rounded-xl border-none text-sm italic shadow-sm resize-none focus:ring-1 focus:ring-blue-100"
                                            rows="2"
                                            value={def.example}
                                            onChange={(e) => handleDefinitionChange(index, 'example', e.target.value)}
                                        />
                                    </div>
                                </div>
                            ))}

                            {/* 5. BOTÓN ADD ANOTHER MEANING AL FINAL */}
                            <button
                                type="button"
                                onClick={handleAddDefinition}
                                className="w-full py-4 flex items-center justify-center gap-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all font-bold border-2 border-dashed border-slate-100 hover:border-blue-200"
                            >
                                <Plus size={20} /> Add another meaning
                            </button>
                        </div>
                        {/* 3.5. SELECTOR DE PRIVACIDAD */}
                        <div className="space-y-3">
                            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Visibility</label>
                            <select
                                value={formData.is_public ? 'public' : 'private'}
                                onChange={(e) => setFormData({ ...formData, is_public: e.target.value === 'public' })}
                                className="w-full p-3 bg-slate-100 rounded-xl outline-none"
                            >
                                <option value="private">🔒 Private (only me)</option>
                                <option value="public">🌐 Public (appears on home)</option>
                            </select>
                        </div>

                        {/* Footer Buttons */}
                        <div className="flex gap-4 pt-6">
                            <button type="button" onClick={onClose}
                                className="flex-1 py-4 text-slate-400 font-bold hover:bg-slate-50 rounded-2xl transition-all">
                                Cancel
                            </button>
                            <button type="submit"
                                className="flex-[2] py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all">
                                {editData ? 'Update Card' : 'Create Card'}
                            </button>
                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateCardModal;