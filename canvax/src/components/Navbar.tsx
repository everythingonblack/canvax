import React from 'react';

interface NavbarProps {
    zoom: number;
    onReset: () => void;
    onExport: () => void;
    onDeleteLayer: () => void;
    onClearCanvas: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ zoom, onReset, onExport, onDeleteLayer, onClearCanvas }) => {
    return (
        <nav className="bg-white border-b border-gray-100 px-6 flex items-center gap-8 h-14 text-sm font-medium select-none shadow-sm z-10">
            <div className="text-xl font-black text-blue-600 italic tracking-tighter">CX</div>

            <div className="dropdown relative h-full flex items-center">
                <button className="px-3 hover:text-blue-600 transition h-full">Berkas</button>
                <div className="dropdown-menu hidden absolute top-full left-0 w-56 bg-white border border-gray-100 shadow-2xl rounded-b-xl py-2 z-[100]">
                    <button onClick={onReset} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600">Proyek Baru</button>
                    <hr className="my-2 border-gray-50" />
                    <button onClick={onExport} className="w-full text-left px-4 py-2 hover:bg-blue-600 hover:text-white">Ekspor ke PNG</button>
                </div>
            </div>

            <div className="dropdown relative h-full flex items-center">
                <button className="px-3 hover:text-blue-600 transition h-full">Edit</button>
                <div className="dropdown-menu hidden absolute top-full left-0 w-56 bg-white border border-gray-100 shadow-2xl rounded-b-xl py-2 z-[100]">
                    <button onClick={onDeleteLayer} className="w-full text-left px-4 py-2 hover:bg-red-50 hover:text-red-600">Hapus Layer Terpilih</button>
                    <button onClick={onClearCanvas} className="w-full text-left px-4 py-2 hover:bg-red-50 hover:text-red-600">Bersihkan Canvas</button>
                </div>
            </div>

            <div className="ml-auto flex items-center gap-4 text-xs text-gray-400">
                <span className="bg-gray-100 px-2 py-1 rounded">Zoom: <span>{Math.round(zoom * 100)}%</span></span>
                <span className="hidden md:inline">Gunakan Pinch / Ctrl + Scroll untuk Zoom</span>
            </div>
        </nav>
    );
};

export default Navbar;
