
import React from 'react';

interface EditorProps {
  code: string;
  onChange: (code: string) => void;
  disabled?: boolean;
}

const Editor: React.FC<EditorProps> = ({ code, onChange, disabled }) => {
  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-700">
      <div className="bg-slate-800 px-4 py-2 flex items-center justify-between border-b border-slate-700">
        <div className="flex space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
        </div>
        <span className="text-xs text-slate-400 font-mono">script.py</span>
      </div>
      <textarea
        value={code}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        spellCheck={false}
        className="flex-1 p-4 bg-transparent text-slate-100 font-mono text-sm resize-none focus:outline-none focus:ring-1 focus:ring-blue-500/50 leading-relaxed"
        placeholder="# Start coding here..."
      />
    </div>
  );
};

export default Editor;
