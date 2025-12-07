import React from 'react';
import { Handle, Position } from 'reactflow';
import { UserCheck } from 'lucide-react';

const ApprovalNode = ({ data, selected }) => {
  return (
    <div 
      key={data._refresh}
      className={`px-4 py-3 rounded-lg border-2 bg-amber-50 border-amber-400 min-w-[180px] transition-all ${
        selected ? 'ring-2 ring-amber-500 shadow-lg' : 'shadow-md'
      }`}
    >
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!bg-amber-600 !w-3 !h-3 !border-2 !border-white" 
      />

      <div className="flex items-center gap-2">
        <UserCheck className="h-5 w-5 text-amber-700" />
        <div className="flex-1">
          <div className="font-semibold text-amber-900 text-sm">
            {data.label}
          </div>

          {data.approverRole && (
            <div className="text-xs text-amber-700 mt-0.5">
              Approver: {data.approverRole}
            </div>
          )}
        </div>
      </div>

      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="!bg-amber-600 !w-3 !h-3 !border-2 !border-white" 
      />
    </div>
  );
};

export default ApprovalNode;
