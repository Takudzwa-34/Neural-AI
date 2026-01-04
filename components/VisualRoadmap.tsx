
import React from 'react';
import { Concept } from '../types';
import { CheckCircle2, Circle, Star, Target } from 'lucide-react';

interface VisualRoadmapProps {
  concepts: Concept[];
  currentConceptIdx: number;
  onConceptSelect: (idx: number) => void;
}

const VisualRoadmap: React.FC<VisualRoadmapProps> = ({ concepts, currentConceptIdx, onConceptSelect }) => {
  return (
    <div className="relative w-full overflow-x-auto py-12 px-8 bg-slate-50 dark:bg-slate-900/50 rounded-[2.5rem] border border-slate-200 dark:border-slate-800">
      <div className="flex items-center min-w-max justify-center space-x-12 relative">
        {/* Background Connection Lines */}
        <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 dark:bg-slate-800 -translate-y-1/2 -z-10" />
        
        {concepts.map((concept, idx) => {
          const isActive = idx === currentConceptIdx;
          const isCompleted = idx < currentConceptIdx;
          
          return (
            <div 
              key={concept.id}
              onClick={() => onConceptSelect(idx)}
              className="relative flex flex-col items-center cursor-pointer group"
            >
              {/* Node */}
              <div className={`
                w-16 h-16 rounded-3xl flex items-center justify-center border-4 transition-all duration-500
                ${isActive 
                  ? 'bg-indigo-600 border-white dark:border-slate-800 shadow-2xl shadow-indigo-500/50 scale-125 z-10' 
                  : isCompleted 
                    ? 'bg-emerald-500 border-emerald-100 dark:border-slate-800 opacity-80'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-50 group-hover:opacity-100'
                }
              `}>
                {isCompleted ? (
                  <CheckCircle2 className="text-white" size={28} />
                ) : isActive ? (
                  <Target className="text-white animate-pulse" size={28} />
                ) : (
                  <Circle className="text-slate-300 dark:text-slate-600" size={28} />
                )}
              </div>

              {/* Label */}
              <div className="absolute -bottom-12 w-32 text-center">
                <p className={`text-[10px] font-black uppercase tracking-tighter ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}>
                  {concept.title}
                </p>
                {isActive && (
                  <div className="mt-1 flex justify-center space-x-0.5">
                    <Star size={8} className="text-amber-400 fill-amber-400" />
                    <Star size={8} className="text-amber-400 fill-amber-400" />
                    <Star size={8} className="text-amber-400 fill-amber-400" />
                  </div>
                )}
              </div>

              {/* Connector dots for steps */}
              <div className="absolute -top-16 flex flex-col items-center space-y-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                {concept.roadmap.map((step, sIdx) => (
                  <div key={sIdx} className="bg-slate-800 dark:bg-slate-700 text-white text-[8px] px-2 py-0.5 rounded shadow-lg whitespace-nowrap">
                    {step.label}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default VisualRoadmap;
