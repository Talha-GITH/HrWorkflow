import React from 'react';
import { Handle, Position } from 'reactflow';
import { CheckSquare } from 'lucide-react';

const TaskNode = ({ data, selected }) => {
  return (
    <div
      key={data._refresh}
      className={`px-4 py-3 rounded-lg border-2 bg-sky-50 border-sky-400 min-w-[180px] transition-all ${
        selected ? 'ring-2 ring-sky-500 shadow-lg' : 'shadow-md'
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-sky-600 !w-3 !h-3 !border-2 !border-white"
      />

      <div className="flex items-center gap-2">
        <CheckSquare className="h-5 w-5 text-sky-700" />
        <div className="flex-1">
          <div className="font-semibold text-sky-900 text-sm">{data.label}</div>
          {data.assignee && (
            <div className="text-xs text-sky-700 mt-0.5">
              Assigned: {data.assignee}
            </div>
          )}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-sky-600 !w-3 !h-3 !border-2 !border-white"
      />
    </div>
  );
};

export default TaskNode;
