import React from 'react';
import { Handle, Position } from 'reactflow';
import { Square } from 'lucide-react';

const EndNode = ({ data, selected }) => {
  return (
    <div
      key={data._refresh}
      className={`px-4 py-3 rounded-lg border-2 bg-rose-50 border-rose-400 min-w-[160px] transition-all ${
        selected ? 'ring-2 ring-rose-500 shadow-lg' : 'shadow-md'
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-rose-600 !w-3 !h-3 !border-2 !border-white"
      />

      <div className="flex items-center gap-2">
        <Square className="h-5 w-5 text-rose-700" />
        <div>
          <div className="font-semibold text-rose-900 text-sm">
            {data.label}
          </div>
          <div className="text-xs text-rose-700">End Point</div>
        </div>
      </div>
    </div>
  );
};

export default EndNode;
