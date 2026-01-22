import React, { useState } from 'react';

interface WelcomeScreenProps {
    onInitCanvas: (w: number, h: number) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onInitCanvas }) => {
    const [customW, setCustomW] = useState<string>('');
    const [customH, setCustomH] = useState<string>('');

    const handleCustomSubmit = () => {
        const w = parseInt(customW) || 1080;
        const h = parseInt(customH) || 1080;
        onInitCanvas(w, h);
    };

    return (
        <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center px-4">
            <div className="text-center mb-12">
                <h1 className="text-6xl font-black text-blue-600 mb-2 tracking-tighter">CANVAX</h1>
                <p className="text-gray-400 text-lg font-medium">Editor Gambar Ringan, Cepat, & Powerful.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full">
                <button
                    onClick={() => onInitCanvas(1080, 1080)}
                    className="bg-white border border-gray-200 p-8 rounded-3xl hover:shadow-xl hover:border-blue-500 transition-all text-left group"
                >
                    <div className="w-12 h-12 bg-blue-50 rounded-2xl mb-4 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M9 3v18" /></svg>
                    </div>
                    <h3 className="font-bold text-xl">Instagram Post</h3>
                    <p className="text-gray-400">1080 x 1080 px</p>
                </button>
                <button
                    onClick={() => onInitCanvas(1280, 720)}
                    className="bg-white border border-gray-200 p-8 rounded-3xl hover:shadow-xl hover:border-blue-500 transition-all text-left group"
                >
                    <div className="w-12 h-12 bg-red-50 rounded-2xl mb-4 flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="12" x="2" y="6" rx="2" /></svg>
                    </div>
                    <h3 className="font-bold text-xl">YouTube Thumbnail</h3>
                    <p className="text-gray-400">1280 x 720 px</p>
                </button>
                <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100">
                    <h3 className="font-bold text-lg mb-4">Ukuran Kustom</h3>
                    <div className="flex gap-2 mb-4">
                        <input
                            type="number"
                            value={customW}
                            onChange={(e) => setCustomW(e.target.value)}
                            placeholder="Lebar"
                            className="w-1/2 px-4 py-3 rounded-xl border-none ring-1 ring-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                        <input
                            type="number"
                            value={customH}
                            onChange={(e) => setCustomH(e.target.value)}
                            placeholder="Tinggi"
                            className="w-1/2 px-4 py-3 rounded-xl border-none ring-1 ring-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>
                    <button
                        onClick={handleCustomSubmit}
                        className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition"
                    >
                        BUAT CANVAS
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WelcomeScreen;
