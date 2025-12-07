import React from 'react';
import { Handle, Position } from 'reactflow';
import { PlayCircle } from 'lucide-react';

const StartNode = ({ data, selected }) => {
  return (
    <div
      key={data._refresh}
      className={`px-4 py-3 rounded-lg border-2 bg-emerald-50 border-emerald-400 min-w-[160px] transition-all ${
        selected ? 'ring-2 ring-emerald-500 shadow-lg' : 'shadow-md'
      }`}
    >
      <div className="flex items-center gap-2">
        <PlayCircle className="h-5 w-5 text-emerald-700" />
        <div>
          <div className="font-semibold text-emerald-900 text-sm">{data.label}</div>
          <div className="text-xs text-emerald-700">Entry Point</div>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-emerald-600 !w-3 !h-3 !border-2 !border-white"
      />
    </div>
  );
};

export default StartNode;
