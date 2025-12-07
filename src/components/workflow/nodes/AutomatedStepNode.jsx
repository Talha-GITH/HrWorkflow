import React from 'react';
import { Handle, Position } from 'reactflow';
import { Zap } from 'lucide-react';

const AutomatedStepNode = ({ data, selected }) => {
  return (
    <div 
      key={data._refresh}
      className={`px-4 py-3 rounded-lg border-2 bg-purple-50 border-purple-400 min-w-[180px] transition-all ${
        selected ? 'ring-2 ring-purple-500 shadow-lg' : 'shadow-md'
      }`}
    >
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!bg-purple-600 !w-3 !h-3 !border-2 !border-white" 
      />

      <div className="flex items-center gap-2">
        <Zap className="h-5 w-5 text-purple-700" />
        <div className="flex-1">
          <div className="font-semibold text-purple-900 text-sm">{data.label}</div>
          {data.action && (
            <div className="text-xs text-purple-700 mt-0.5">{data.action}</div>
          )}
        </div>
      </div>

      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="!bg-purple-600 !w-3 !h-3 !border-2 !border-white" 
      />
    </div>
  );
};

export default AutomatedStepNode;
