import React, { useState } from 'react';
import { X, CheckCircle, XCircle, Clock, AlertTriangle, Play } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';

const SimulationPanel = ({ result, onClose, onRerun }) => {
  const [expandedSteps, setExpandedSteps] = useState(new Set());

  const toggleStep = (stepId) => {
    const newExpanded = new Set(expandedSteps);
    if (newExpanded.has(stepId)) {
      newExpanded.delete(stepId);
    } else {
      newExpanded.add(stepId);
    }
    setExpandedSteps(newExpanded);
  };

  if (!result) return null;

  return (
    <div className="w-96 bg-white border-l border-slate-200 overflow-hidden flex flex-col h-full">
      <div className="border-b border-slate-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-slate-900">Workflow Simulation</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2 mb-2">
          {result.success ? (
            <Badge className="bg-emerald-100 text-emerald-700 border-emerald-300">
              <CheckCircle className="h-3 w-3 mr-1" />
              Success
            </Badge>
          ) : (
            <Badge className="bg-red-100 text-red-700 border-red-300">
              <XCircle className="h-3 w-3 mr-1" />
              Failed
            </Badge>
          )}
          <span className="text-sm text-slate-600">{result.totalSteps} steps</span>
          <span className="text-sm text-slate-600">{result.executionTime}</span>
        </div>

        <Button
          onClick={onRerun}
          variant="outline"
          size="sm"
          className="w-full"
        >
          <Play className="h-4 w-4 mr-1" />
          Run Again
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {result.steps && result.steps.map((step, index) => (
            <Card
              key={step.nodeId + index}
              className={`p-3 cursor-pointer transition-all ${
                step.status === 'error' ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-slate-300'
              }`}
              onClick={() => toggleStep(step.nodeId + index)}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  {step.status === 'success' ? (
                    <CheckCircle className="h-5 w-5 text-emerald-600" />
                  ) : step.status === 'error' ? (
                    <XCircle className="h-5 w-5 text-red-600" />
                  ) : (
                    <Clock className="h-5 w-5 text-slate-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-slate-900">
                      Step {step.step}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {step.nodeType?.replace(/Node$/, '') || 'Unknown'}
                    </Badge>
                  </div>
                  <div className="text-sm font-semibold text-slate-700 mb-1">
                    {step.nodeLabel}
                  </div>
                  <div className="text-xs text-slate-600">{step.message}</div>
                  
                  {expandedSteps.has(step.nodeId + index) && (
                    <div className="mt-3 pt-3 border-t border-slate-200 space-y-2">
                      <div>
                        <span className="text-xs font-medium text-slate-700">Node ID:</span>
                        <div className="text-xs text-slate-600 font-mono mt-0.5">{step.nodeId}</div>
                      </div>
                      <div>
                        <span className="text-xs font-medium text-slate-700">Timestamp:</span>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {new Date(step.timestamp).toLocaleString()}
                        </div>
                      </div>
                      {step.details && Object.keys(step.details).length > 0 && (
                        <div>
                          <span className="text-xs font-medium text-slate-700">Details:</span>
                          <pre className="text-xs text-slate-600 mt-1 bg-slate-50 p-2 rounded overflow-x-auto">
                            {JSON.stringify(step.details, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}

          {(!result.steps || result.steps.length === 0) && (
            <Card className="p-6 text-center">
              <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto mb-2" />
              <p className="text-sm text-slate-600">No steps to display</p>
              <p className="text-xs text-slate-500 mt-1">
                {result.error || 'Add nodes to your workflow to simulate execution'}
              </p>
            </Card>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default SimulationPanel;
