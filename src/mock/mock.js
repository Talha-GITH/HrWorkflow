// Mock data for HR Workflow Designer

export const mockAutomations = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'], description: 'Send an automated email notification' },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient', 'format'], description: 'Generate a document from template' },
  { id: 'create_ticket', label: 'Create IT Ticket', params: ['title', 'priority', 'department'], description: 'Create an IT support ticket' },
  { id: 'send_slack', label: 'Send Slack Message', params: ['channel', 'message'], description: 'Send notification to Slack channel' },
  { id: 'update_hris', label: 'Update HRIS', params: ['employee_id', 'field', 'value'], description: 'Update employee record in HRIS' },
  { id: 'schedule_meeting', label: 'Schedule Meeting', params: ['attendees', 'duration', 'topic'], description: 'Schedule a calendar meeting' }
];

export const mockWorkflowSimulation = (workflow) => {
  const steps = [];
  const nodes = workflow.nodes || [];
  const edges = workflow.edges || [];
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const edgeMap = new Map();
  edges.forEach(edge => { if (!edgeMap.has(edge.source)) { edgeMap.set(edge.source, []); } edgeMap.get(edge.source).push(edge.target); });
  const startNode = nodes.find(n => n.type === 'startNode');
  if (!startNode) { return { success: false, error: 'No start node found', steps: [] }; }
  const visited = new Set();
  const simulate = (nodeId, stepNum = 1) => {
    if (visited.has(nodeId)) { steps.push({ step: stepNum, nodeId, status: 'error', message: 'Cycle detected in workflow', timestamp: new Date().toISOString() }); return false; }
    visited.add(nodeId);
    const node = nodeMap.get(nodeId);
    if (!node) return true;
    const stepStatus = 'success';
    steps.push({ step: stepNum, nodeId, nodeType: node.type, nodeLabel: node.data?.label || 'Untitled', status: stepStatus, message: `${node.data?.label || 'Node'} executed successfully`, timestamp: new Date().toISOString(), details: node.data });
    const nextNodes = edgeMap.get(nodeId) || [];
    nextNodes.forEach(nextId => { simulate(nextId, stepNum + 1); });
    return true;
  };
  simulate(startNode.id);
  return { success: steps.every(s => s.status === 'success'), totalSteps: steps.length, steps, executionTime: `${(Math.random() * 2 + 1).toFixed(2)}s`, timestamp: new Date().toISOString() };
};

export const validateWorkflow = (workflow) => {
  const errors = []; const warnings = []; const nodes = workflow.nodes || []; const edges = workflow.edges || [];
  const startNodes = nodes.filter(n => n.type === 'startNode');
  if (startNodes.length === 0) { errors.push({ type: 'error', message: 'Workflow must have a start node' }); } else if (startNodes.length > 1) { errors.push({ type: 'error', message: 'Workflow can only have one start node' }); }
  const endNodes = nodes.filter(n => n.type === 'endNode');
  if (endNodes.length === 0) { warnings.push({ type: 'warning', message: 'Workflow should have at least one end node' }); }
  const connectedNodes = new Set(); edges.forEach(edge => { connectedNodes.add(edge.source); connectedNodes.add(edge.target); });
  nodes.forEach(node => { if (!connectedNodes.has(node.id) && nodes.length > 1) { warnings.push({ type: 'warning', message: `Node "${node.data?.label || node.id}" is not connected`, nodeId: node.id }); } });
  nodes.forEach(node => { if (!node.data?.label || node.data.label.trim() === '') { warnings.push({ type: 'warning', message: `Node "${node.id}" is missing a title`, nodeId: node.id }); } });
  return { isValid: errors.length === 0, errors, warnings };
};
