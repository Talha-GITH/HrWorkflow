import React from 'react';
import { PlayCircle, CheckSquare, UserCheck, Zap, StopCircle, GripVertical } from 'lucide-react';
import { Card } from '../ui/card';

const nodeCategories = [
  { type: 'startNode', label: 'Start Node', icon: PlayCircle, color: 'bg-emerald-100 text-emerald-700 border-emerald-300', description: 'Workflow entry point' },
  { type: 'taskNode', label: 'Task Node', icon: CheckSquare, color: 'bg-sky-100 text-sky-700 border-sky-300', description: 'Human task assignment' },
  { type: 'approvalNode', label: 'Approval Node', icon: UserCheck, color: 'bg-amber-100 text-amber-700 border-amber-300', description: 'Manager/HR approval' },
  { type: 'automatedStepNode', label: 'Automated Step', icon: Zap, color: 'bg-purple-100 text-purple-700 border-purple-300', description: 'System-triggered action' },
  { type: 'endNode', label: 'End Node', icon: StopCircle, color: 'bg-rose-100 text-rose-700 border-rose-300', description: 'Workflow completion' },
];

const NodeSidebar = () => {
  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="w-72 bg-white border-r border-slate-200 p-4 overflow-y-auto">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-900 mb-1">Workflow Nodes</h2>
        <p className="text-sm text-slate-600">Drag nodes to the canvas</p>
      </div>
      <div className="space-y-3">
        {nodeCategories.map((node) => {
          const Icon = node.icon;
          return (
            <Card key={node.type} className={`p-3 cursor-grab active:cursor-grabbing border-2 transition-all hover:shadow-md ${node.color}`} draggable onDragStart={(e) => onDragStart(e, node.type)}>
              <div className="flex items-start gap-3">
                <div className="mt-0.5"><GripVertical className="h-4 w-4 opacity-50" /></div>
                <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{node.label}</div>
                  <div className="text-xs opacity-75 mt-0.5">{node.description}</div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      <div className="mt-6 p-3 bg-slate-50 rounded-lg border border-slate-200">
        <h3 className="text-sm font-semibold text-slate-900 mb-2">Quick Tips</h3>
        <ul className="text-xs text-slate-600 space-y-1.5">
          <li>• Drag nodes onto the canvas</li>
          <li>• Click a node to configure it</li>
          <li>• Connect nodes by dragging edges</li>
          <li>• Press Delete to remove selected node</li>
          <li>• Use Test Workflow to simulate</li>
        </ul>
      </div>
    </div>
  );
};

export default NodeSidebar;
