
import React from 'react';
import { LearnerModel } from '../types';
import { Target, Brain, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';

interface ModelDashboardProps {
  model: LearnerModel;
}

const ModelDashboard: React.FC<ModelDashboardProps> = ({ model }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Learner Profile</h3>
      
      <div className="grid grid-cols-1 gap-3">
        <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm flex items-start space-x-3">
          <TrendingUp className="text-indigo-500" size={18} />
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase">Confidence</p>
            <p className="text-sm font-semibold capitalize dark:text-slate-200">{model.confidence_level}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center space-x-2 mb-2">
            <AlertTriangle className="text-amber-500" size={18} />
            <p className="text-[10px] font-bold text-slate-400 uppercase">Focus Areas</p>
          </div>
          <div className="flex flex-wrap gap-1">
            {model.weak_topics.length > 0 ? (
              model.weak_topics.map((t, i) => (
                <span key={i} className="px-2 py-0.5 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded text-[11px] border border-amber-100 dark:border-amber-900/50 font-medium">{t}</span>
              ))
            ) : (
              <span className="text-xs text-slate-400 italic">No blockers yet</span>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center space-x-2 mb-2">
            <Brain className="text-purple-500" size={18} />
            <p className="text-[10px] font-bold text-slate-400 uppercase">Active Style</p>
          </div>
          <p className="text-sm font-semibold capitalize dark:text-slate-200">{model.preferred_style.replace('_', ' ')}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center space-x-2 mb-2">
            <CheckCircle className="text-emerald-500" size={18} />
            <p className="text-[10px] font-bold text-slate-400 uppercase">Successes</p>
          </div>
          <div className="flex flex-wrap gap-1">
            {model.successful_strategies.length > 0 ? (
              model.successful_strategies.map((s, i) => (
                <span key={i} className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded text-[11px] border border-emerald-100 dark:border-emerald-900/50 font-medium">{s}</span>
              ))
            ) : (
              <span className="text-xs text-slate-400 italic">Eager to learn!</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelDashboard;
