import React, { useState } from 'react';
import { ReactFlowProvider } from 'reactflow';
import WorkflowCanvas from '../components/workflow/WorkflowCanvas';
import NodeSidebar from '../components/workflow/NodeSidebar';
import NodeConfigPanel from '../components/workflow/NodeConfigPanel';
import SimulationPanel from '../components/workflow/SimulationPanel';
import MetricsPanel from '../components/workflow/MetricsPanel';
import { mockWorkflowSimulation, validateWorkflow } from '../mock/mock';
import { Workflow } from 'lucide-react';

const WorkflowDesigner = () => {
  const [selectedNode, setSelectedNode] = useState(null);
  const [simulationResult, setSimulationResult] = useState(null);
  const [workflow, setWorkflow] = useState({ nodes: [], edges: [] });
  const [showSimulation, setShowSimulation] = useState(false);
  const [showMetrics, setShowMetrics] = useState(true);

  const handleNodeSelect = (node) => {
    setSelectedNode(node);
  };

  const handleNodeUpdate = (nodeId, newData) => {
    // This will be handled by WorkflowCanvas internally
  };

  const handleSimulate = (workflowData) => {
    setWorkflow(workflowData);
    const validation = validateWorkflow(workflowData);
    
    if (!validation.isValid) {
      const result = {
        success: false,
        error: validation.errors[0]?.message || 'Validation failed',
        steps: [],
        totalSteps: 0,
        executionTime: '0s'
      };
      setSimulationResult(result);
      setShowSimulation(true);
      return;
    }

    const result = mockWorkflowSimulation(workflowData);
    setSimulationResult(result);
    setShowSimulation(true);
  };

  const handleCloseSimulation = () => {
    setShowSimulation(false);
  };

  const handleCloseConfig = () => {
    setSelectedNode(null);
  };

  const validation = validateWorkflow(workflow);
  const validationIssues = [...validation.errors, ...validation.warnings];

  return (
    <div className="h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-100 rounded-lg">
            <Workflow className="h-6 w-6 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">HR Workflow Designer</h1>
            <p className="text-sm text-slate-600">Design and test your HR workflows</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-600">
            {workflow.nodes?.length || 0} nodes • {workflow.edges?.length || 0} connections
          </span>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Node Sidebar */}
        <NodeSidebar />

        {/* Canvas */}
        <div className="flex-1 flex flex-col">
          <ReactFlowProvider>
            <WorkflowCanvas
              onNodeSelect={handleNodeSelect}
              onSimulate={handleSimulate}
              selectedNode={selectedNode}
              validationErrors={validationIssues}
            />
          </ReactFlowProvider>
        </div>

        {/* Right Sidebar - Config or Simulation */}
        {showSimulation ? (
          <SimulationPanel
            result={simulationResult}
            onClose={handleCloseSimulation}
            onRerun={() => handleSimulate(workflow)}
          />
        ) : selectedNode ? (
          <NodeConfigPanel
            node={selectedNode}
            onClose={handleCloseConfig}
            onUpdate={handleNodeUpdate}
          />
        ) : showMetrics ? (
          <MetricsPanel workflow={workflow} />
        ) : null}
      </div>
    </div>
  );
};

export default WorkflowDesigner;
