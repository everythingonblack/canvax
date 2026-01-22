import React from 'react';
import type { Layer } from '../types';

interface SidebarProps {
    selectedLayer: Layer | null;
    layers: Layer[];
    onSelectLayer: (index: number) => void;
    onToggleVisibility: (index: number, e: React.MouseEvent) => void;
    onMoveUp: (index: number) => void;
    onMoveDown: (index: number) => void;
    onMoveToFront: (index: number) => void;
    onMoveToBack: (index: number) => void;
    canvasWidth: number;
    canvasHeight: number;
}

const Sidebar: React.FC<SidebarProps> = ({
    selectedLayer,
    layers,
    onSelectLayer,
    onToggleVisibility,
    onMoveUp,
    onMoveDown,
    onMoveToFront,
    onMoveToBack,
    canvasWidth,
    canvasHeight
}) => {
    return (
        <aside className="w-80 bg-white border-l border-gray-100 flex flex-col shadow-sm select-none">
            <div className="p-6 border-b border-gray-50">
                <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">Transformasi</h4>
                <div id="props-panel" className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                    {selectedLayer ? (
                        <>
                            <div><label className="text-[10px] font-bold text-gray-400 block uppercase">Pos X</label>{Math.round(selectedLayer.x)}</div>
                            <div><label className="text-[10px] font-bold text-gray-400 block uppercase">Pos Y</label>{Math.round(selectedLayer.y)}</div>
                            <div><label className="text-[10px] font-bold text-gray-400 block uppercase">Lebar</label>{Math.round(selectedLayer.w)} px</div>
                            <div><label className="text-[10px] font-bold text-gray-400 block uppercase">Rotasi</label>{Math.round(selectedLayer.rotation * 180 / Math.PI)}°</div>
                        </>
                    ) : (
                        <p className="text-xs text-gray-400 italic col-span-2">Pilih layer.</p>
                    )}
                </div>
            </div>

            <div className="flex-1 flex flex-col min-h-0">
                <div className="p-6 pb-2 flex justify-between items-center text-gray-800">
                    <h4 className="text-sm font-bold tracking-tight">Layers</h4>
                    <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">{layers.length}</span>
                </div>
                <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2 no-scrollbar">
                    {[...layers].reverse().map((layer, revIdx) => {
                        const actualIdx = layers.length - 1 - revIdx;
                        const isActive = selectedLayer?.id === layer.id;

                        return (
                            <div
                                key={layer.id}
                                onClick={() => onSelectLayer(actualIdx)}
                                className={`layer-item group flex items-center gap-3 p-3 rounded-xl border border-transparent cursor-pointer transition-all ${isActive ? 'active shadow-sm' : 'hover:bg-gray-50 hover:border-gray-100'}`}
                            >
                                <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                                    <img src={layer.img.src} className="w-full h-full object-cover" alt={layer.name} />
                                </div>
                                <span className="flex-1 text-xs font-bold text-gray-700 truncate">{layer.name}</span>
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onMoveToFront(actualIdx); }}
                                        className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-blue-500 transition-colors"
                                        title="Move to Front"
                                    >
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                            <path d="M13 7l5 5-5 5M6 17V7" />
                                            <path d="M18 17V7" strokeWidth="0" fill="currentColor" />
                                            {/* Using a double arrow up icon instead */}
                                            <path d="M7 11l5-5 5 5M7 17l5-5 5 5" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onMoveUp(actualIdx); }}
                                        className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-blue-500 transition-colors"
                                        title="Move Up"
                                    >
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                            <path d="M18 15l-6-6-6 6" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onMoveDown(actualIdx); }}
                                        className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-blue-500 transition-colors"
                                        title="Move Down"
                                    >
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                            <path d="M6 9l6 6 6-6" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onMoveToBack(actualIdx); }}
                                        className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-blue-500 transition-colors"
                                        title="Move to Back"
                                    >
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                            <path d="M7 7l5 5 5-5M7 13l5 5 5-5" />
                                        </svg>
                                    </button>
                                </div>
                                <button
                                    onClick={(e) => onToggleVisibility(actualIdx, e)}
                                    className={`transition text-gray-400 hover:text-blue-500 ${layer.visible ? 'opacity-100' : 'opacity-50'}`}
                                >
                                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                                    </svg>
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="p-6 border-t border-gray-50 bg-gray-50/50">
                <div className="text-[10px] text-gray-400 uppercase font-bold mb-1">Canvas Info</div>
                <div className="text-xs font-mono text-gray-500">{canvasWidth} x {canvasHeight} px</div>
            </div>
        </aside>
    );
};

export default Sidebar;
