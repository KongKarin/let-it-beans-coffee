"use client";
import {useState} from 'react';

const weights = ['250g', '500g', '1kg'];

export default function WeightSelector() {
  const [selected, setSelected] = useState('250g');

  return (
    <div className="flex space-x-2">
      {weights.map(weight => (
        <button
          key={weight}
          onClick={() => setSelected(weight)}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            selected === weight 
              ? 'bg-slate-800 text-white shadow-md' 
              : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
          }`}
        >
          {weight}
        </button>
      ))}
    </div>
  );
}
