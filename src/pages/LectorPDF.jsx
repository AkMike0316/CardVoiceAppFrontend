import { useState, useRef, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { Play, Square, Share2, RotateCcw, Save } from 'lucide-react';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

const LectorPDF = () => {
    const [pdfFile, setPdfFile] = useState(null);
    const [numPages, setNumPages] = useState(null);
    const [selectedText, setSelectedText] = useState('');
    const [audioBlob, setAudioBlob] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [telegramNumber, setTelegramNumber] = useState('');
    const utteranceRef = useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type === 'application/pdf') {
            setPdfFile(file);
            setNumPages(null);
        }
    };

    const handleMouseUp = () => {
        const selection = window.getSelection().toString().trim();
        if (selection) {
            setSelectedText(selection);
        }
    };

    const handlePlay = () => {
        if (!selectedText) return;

        if (utteranceRef.current && isPaused) {
            window.speechSynthesis.resume();
            setIsPaused(false);
            setIsPlaying(true);
        } else {
            const utterance = new SpeechSynthesisUtterance(selectedText);
            utterance.lang = 'es-ES';
            utterance.onstart = () => {
                setIsPlaying(true);
                setIsPaused(false);
            };
            utterance.onpause = () => {
                setIsPlaying(false);
                setIsPaused(true);
            };
            utterance.onresume = () => {
                setIsPlaying(true);
                setIsPaused(false);
            };
            utterance.onend = () => {
                setIsPlaying(false);
                setIsPaused(false);
                utteranceRef.current = null;
                handleSaveRecording(new Blob([selectedText], { type: 'audio/wav' }));
            };
            utteranceRef.current = utterance;
            window.speechSynthesis.speak(utterance);
        }
    };

    const handlePause = () => {
        if (window.speechSynthesis.speaking && !isPaused) {
            window.speechSynthesis.pause();
        }
    };

    const handleClear = () => {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
        setIsPaused(false);
        setSelectedText('');
        setAudioBlob(null);
        utteranceRef.current = null;
    };

    const handleSave = () => {
        if (!selectedText) return;
        const blob = new Blob([selectedText], { type: 'text/plain' });
        setAudioBlob(blob);
        alert('Grabación guardada (simulado)');
    };

    const handleShareAudio = () => {
        if (!selectedText || !telegramNumber) {
            alert('Por favor, selecciona un texto y escribe un número de Telegram.');
            return;
        }
        const message = encodeURIComponent(`Escucha esta nota de voz: ${selectedText}`);
        const telegramUrl = `https://t.me/share?url=${encodeURIComponent(window.location.href)}&text=${message}`;
        window.open(telegramUrl, '_blank');
    };

    const handleSaveRecording = (audioBlob) => {
        alert('Audio guardado en Mis Grabaciones');
    };

    const onDocumentLoadSuccess = ({ numPages }) => {
        setNumPages(numPages);
    };

    return (
        <div className="flex flex-col h-screen bg-slate-100">
            <div className="bg-white p-4 shadow-sm flex items-center justify-between">
                <input type="file" onChange={handleFileChange} className="text-sm border p-2 rounded" />
                <div className="flex gap-4">
                    {!isPlaying && (
                        <button
                            onClick={handlePlay}
                            disabled={!selectedText}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition ${selectedText ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-400 text-white cursor-not-allowed'}`}>
                            <Play size={18} />
                            {isPaused ? 'Continuar' : 'Leer Selección'}
                        </button>
                    )}
                    {isPlaying && (
                        <button onClick={handlePause} className="flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition bg-yellow-500 text-white hover:bg-yellow-600">
                            <Square size={18} />
                            Pause
                        </button>
                    )}
                    {(isPlaying || isPaused) && (
                        <button onClick={handlePlay} className="flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition bg-green-600 text-white hover:bg-green-700">
                            <RotateCcw size={18} />
                            Repeat
                        </button>
                    )}
                    {selectedText && (
                        <button onClick={handleClear} className="flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition bg-red-500 text-white hover:bg-red-600">
                            Delete
                        </button>
                    )}
                    <button onClick={handleSave} disabled={!selectedText} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition ${selectedText ? 'bg-purple-600 text-white hover:bg-purple-700' : 'bg-gray-400 text-white cursor-not-allowed'}`}>
                        <Save size={18} />
                        save
                    </button>
                </div>
            </div>
            <div className="flex flex-1 overflow-hidden">
                <div className="flex-1 overflow-auto p-4" onMouseUp={handleMouseUp}>
                    {pdfFile ? (
                        <Document file={pdfFile} onLoadSuccess={onDocumentLoadSuccess} className="flex flex-col items-center">
                            {Array.from({ length: numPages || 0 }, (_, index) => (
                                <Page key={`page_${index + 1}`} pageNumber={index + 1} renderTextLayer={true} />
                            ))}
                        </Document>
                    ) : (
                        <div className="h-full flex items-center justify-center border-4 border-dashed border-slate-300 rounded-2xl">
                            <p className="text-slate-400 font-medium">Upload a PDF file to get started</p>
                        </div>
                    )}
                </div>
                <div className="w-80 bg-white border-l p-4 flex flex-col">
                    <h3 className="font-bold text-slate-800 mb-4 uppercase text-xs tracking-widest">Selected Text</h3>
                    <div className="flex-1 bg-slate-50 p-3 rounded-xl border text-sm text-slate-600 overflow-y-auto italic">
                        {selectedText || "Resalta cualquier texto en el PDF para leerlo o grabarlo..."}
                    </div>
                    <div className="mt-4 space-y-3">
                        <label className="text-xs font-bold text-slate-400">VOICE SETTINGS</label>
                        <select className="w-full p-2 border rounded-lg text-sm outline-none">
                            <option>Español (México) - Female</option>
                            <option>English (US) - Male</option>
                        </select>
                        <div className="mt-6 pt-6 border-t border-slate-200 space-y-4">
                            <h4 className="text-xs font-bold text-blue-600 uppercase tracking-widest">Programming and Shipping</h4>
                            <div>
                                <label className="text-[10px] font-bold text-slate-400 block mb-1">Telegram Number</label>
                                <div className="flex gap-2">
                                    <input type="tel" placeholder="+57..." value={telegramNumber} onChange={(e) => setTelegramNumber(e.target.value)} className="flex-1 p-2 text-xs border rounded-lg outline-none focus:ring-1 focus:ring-green-500" />
                                </div>
                                <p className="text-[9px] text-slate-400 mt-1">* The number will be authenticated directly via Telegram.</p>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-slate-400 block mb-1">REPETIR ACCIÓN HASTA</label>
                                <input type="date" className="w-full p-2 text-xs border rounded-lg outline-none focus:ring-1 focus:ring-blue-500" />
                            </div>
                            <button onClick={handleShareAudio} disabled={!selectedText || !telegramNumber} className="w-full bg-green-500 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-green-600 transition-colors shadow-lg shadow-green-100 disabled:bg-gray-400 disabled:cursor-not-allowed">
                                <Share2 size={14} /> Send to Telegram
                            </button>
                            <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
                                <div className="flex justify-between text-[10px] font-bold text-blue-800 mb-1">
                                    <span>USE OF ACTIONS</span>
                                    <span>12 / 50</span>
                                </div>
                                <div className="w-full bg-blue-200 h-1.5 rounded-full overflow-hidden">
                                    <div className="bg-blue-600 h-full w-[24%]"></div>
                                </div>
                                <p className="text-[9px] text-blue-600 mt-2 font-medium">Free actions remaining. Upgrade to **Premium** for unlimited.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LectorPDF;