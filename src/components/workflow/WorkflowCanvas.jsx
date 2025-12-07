import React, { useCallback, useRef, useState } from 'react';
import ReactFlow, {
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import StartNode from './nodes/StartNode';
import TaskNode from './nodes/TaskNode';
import ApprovalNode from './nodes/ApprovalNode';
import AutomatedStepNode from './nodes/AutomatedStepNode';
import EndNode from './nodes/EndNode';
import { Button } from '../ui/button';
import { Download, Upload, Play, AlertCircle } from 'lucide-react';
import { toast } from '../../hooks/use-toast';

const nodeTypes = {
  startNode: StartNode,
  taskNode: TaskNode,
  approvalNode: ApprovalNode,
  automatedStepNode: AutomatedStepNode,
  endNode: EndNode,
};

const WorkflowCanvas = ({ 
  onNodeSelect, 
  onSimulate, 
  selectedNode,
  validationErrors 
}) => {

  const reactFlowWrapper = useRef(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  const onConnect = useCallback(
    (params) => {
      const newEdge = {
        ...params,
        animated: true,
        markerEnd: {
          type: MarkerType.ArrowClosed,
        },
        style: { stroke: '#64748b', strokeWidth: 2 },
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      if (!type) return;

      const position = reactFlowInstance?.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const nodeId = `${type}_${Date.now()}`;
      const newNode = {
        id: nodeId,
        type,
        position,
        data: { 
          label: getDefaultLabel(type),
          onChange: (data) => handleNodeDataChange(nodeId, data),
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  const getDefaultLabel = (type) => {
    const labels = {
      startNode: 'Start',
      taskNode: 'New Task',
      approvalNode: 'Approval Required',
      automatedStepNode: 'Automated Action',
      endNode: 'End',
    };
    return labels[type] || 'New Node';
  };

  const handleNodeDataChange = (nodeId, newData) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: { 
              ...node.data, 
              ...newData,
              _refresh: Date.now()  
            },
          };
        }
        return node;
      })
    );
  };
  

  const onNodeClick = useCallback(
    (event, node) => {
      onNodeSelect({
        node,
        save: () => handleSaveNode(node.id),
        delete: () => handleDeleteNode(node.id)
      });
    },
    [onNodeSelect]
  );

  const onPaneClick = useCallback(() => {
    onNodeSelect(null);
  }, [onNodeSelect]);

  const handleSaveNode = (nodeId) => {
    toast({
      title: "Node Saved",
      description: `Node ${nodeId} has been updated successfully.`,
    });
  };

  const handleDeleteNode = useCallback((nodeId) => {
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) => eds.filter(
      (edge) => edge.source !== nodeId && edge.target !== nodeId
    ));

    onNodeSelect(null);

    toast({
      title: "Node Deleted",
      description: `Node ${nodeId} has been removed.`,
    });
  }, [setEdges, setNodes, onNodeSelect]);

  const handleExport = () => {
    const workflow = {
      nodes: nodes.map(node => ({
        ...node,
        data: { ...node.data, onChange: undefined }
      })),
      edges,
    };
    
    const dataStr = JSON.stringify(workflow, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `workflow_${Date.now()}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();

    toast({
      title: 'Workflow Exported',
      description: 'Workflow has been exported successfully',
    });
  };

  const handleImport = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const workflow = JSON.parse(e.target?.result);
        const importedNodes = workflow.nodes.map(node => ({
          ...node,
          data: {
            ...node.data,
            onChange: (data) => handleNodeDataChange(node.id, data)
          }
        }));
        
        setNodes(importedNodes);
        setEdges(workflow.edges || []);
        
        toast({
          title: 'Workflow Imported',
          description: 'Workflow has been imported successfully',
        });
      } catch (error) {
        toast({
          title: 'Import Failed',
          description: 'Failed to parse workflow file',
          variant: 'destructive',
        });
      }
    };
    reader.readAsText(file);
  };

  const handleSimulate = () => {
    onSimulate({ nodes, edges });
  };

  React.useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedNode) {
        handleDeleteNode(selectedNode.node.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNode, handleDeleteNode]);

  return (
    <div className="h-full flex flex-col bg-slate-50">
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-slate-900">Workflow Canvas</h2>
          {validationErrors && validationErrors.length > 0 && (
            <div className="flex items-center gap-1 text-amber-600 text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>{validationErrors.length} issue{validationErrors.length > 1 ? 's' : ''}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={handleSimulate}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
            size="sm"
          >
            <Play className="h-4 w-4 mr-1" />
            Test Workflow
          </Button>

          <Button
            onClick={handleExport}
            variant="outline"
            size="sm"
          >
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>

          <label>
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
            <Button
              onClick={(e) => e.currentTarget.previousElementSibling.click()}
              variant="outline"
              size="sm"
            >
              <Upload className="h-4 w-4 mr-1" />
              Import
            </Button>
          </label>

        </div>
      </div>

      <div ref={reactFlowWrapper} className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onInit={setReactFlowInstance}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          fitView
          className="bg-slate-50"
        >
          <Background color="#cbd5e1" gap={16} />
          <Controls className="bg-white border border-slate-200 rounded-lg" />
          <MiniMap
            className="bg-white border border-slate-200 rounded-lg"
            nodeColor={(node) => {
              const colors = {
                startNode: '#10b981',
                taskNode: '#38bdf8',
                approvalNode: '#f59e0b',
                automatedStepNode: '#a78bfa',
                endNode: '#fb7185',
              };
              return colors[node.type] || '#94a3b8';
            }}
          />
        </ReactFlow>
      </div>
    </div>
  );
};

export default WorkflowCanvas;
