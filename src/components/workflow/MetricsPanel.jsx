import React from 'react';
import { Card } from '../ui/card';
import { Activity, GitBranch, CheckCircle, AlertCircle } from 'lucide-react';
import { validateWorkflow } from '../../mock/mock';

const MetricsPanel = ({ workflow }) => {
  const nodes = workflow?.nodes || [];
  const edges = workflow?.edges || [];
  const validation = validateWorkflow(workflow || { nodes: [], edges: [] });

  const nodeTypeCounts = nodes.reduce((acc, node) => {
    const type = node.type?.replace(/Node$/, '') || 'Unknown';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  const metrics = [
    {
      label: 'Total Nodes',
      value: nodes.length,
      icon: Activity,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'Connections',
      value: edges.length,
      icon: GitBranch,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      label: 'Valid',
      value: validation.isValid ? 'Yes' : 'No',
      icon: validation.isValid ? CheckCircle : AlertCircle,
      color: validation.isValid ? 'text-emerald-600' : 'text-red-600',
      bgColor: validation.isValid ? 'bg-emerald-50' : 'bg-red-50',
    },
  ];

  return (
    <div className="w-72 bg-white border-l border-slate-200 p-4 overflow-y-auto">
      <h2 className="text-lg font-semibold text-slate-900 mb-4">Workflow Metrics</h2>

      <div className="space-y-3 mb-6">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label} className="p-3">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${metric.bgColor}`}>
                  <Icon className={`h-5 w-5 ${metric.color}`} />
                </div>
                <div className="flex-1">
                  <div className="text-xs text-slate-600">{metric.label}</div>
                  <div className="text-lg font-semibold text-slate-900">{metric.value}</div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-900 mb-3">Node Types</h3>
        <div className="space-y-2">
          {Object.entries(nodeTypeCounts).map(([type, count]) => (
            <div key={type} className="flex items-center justify-between text-sm">
              <span className="text-slate-600">{type}</span>
              <span className="font-medium text-slate-900">{count}</span>
            </div>
          ))}
          {Object.keys(nodeTypeCounts).length === 0 && (
            <p className="text-xs text-slate-500 italic">No nodes added yet</p>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-900 mb-3">Validation</h3>
        
        {validation.errors.length > 0 && (
          <div className="mb-3">
            <div className="text-xs font-medium text-red-700 mb-2">Errors</div>
            <div className="space-y-1">
              {validation.errors.map((error, index) => (
                <div key={index} className="text-xs text-red-600 bg-red-50 p-2 rounded">
                  {error.message}
                </div>
              ))}
            </div>
          </div>
        )}

        {validation.warnings.length > 0 && (
          <div>
            <div className="text-xs font-medium text-amber-700 mb-2">Warnings</div>
            <div className="space-y-1">
              {validation.warnings.map((warning, index) => (
                <div key={index} className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
                  {warning.message}
                </div>
              ))}
            </div>
          </div>
        )}

        {validation.isValid && validation.warnings.length === 0 && (
          <div className="text-xs text-emerald-600 bg-emerald-50 p-2 rounded">
            Workflow is valid with no issues
          </div>
        )}
      </div>
    </div>
  );
};

export default MetricsPanel;
