import React from 'react';
import { Radio, ArrowRight } from 'lucide-react';

const HardwareRadarCard = ({ device, isSelected, onSelect }) => {
    return (
        <div 
            onClick={() => onSelect(device)}
            className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                isSelected 
                ? 'border-blue-500 bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.2)]' 
                : 'border-[#30363d] bg-[#161b22] hover:border-slate-500'
            }`}
        >
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${isSelected ? 'bg-blue-500 text-white' : 'bg-[#0d1117] text-slate-500'}`}>
                        <Radio className={`w-4 h-4 ${isSelected ? 'animate-pulse' : ''}`} />
                    </div>
                    <div>
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Device ID</span>
                        <p className="text-sm font-mono font-bold text-white tracking-tighter">{device.vtrId}</p>
                    </div>
                </div>
                <ArrowRight className={`w-4 h-4 transition-transform ${isSelected ? 'translate-x-1 text-blue-500' : 'text-slate-700 group-hover:text-slate-400'}`} />
            </div>
            <div className="mt-3 flex gap-4 text-[9px] font-bold text-slate-500 uppercase">
                <span>Lat: {device.latitude?.toFixed(4)}</span>
                <span>Long: {device.longitude?.toFixed(4)}</span>
            </div>
        </div>
    );
};

export default HardwareRadarCard;