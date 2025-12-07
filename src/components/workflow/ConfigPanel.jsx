import React, { useState, useEffect } from 'react';
import useWorkflowStore from '../page/workflowStore';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { X, Save, Trash2 } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ConfigPanel = () => {
  const { selectedNode, updateNode, deleteNode, clearSelection } = useWorkflowStore();
  const [formData, setFormData] = useState({});
  const [automatedActions, setAutomatedActions] = useState([]);
  const [customFields, setCustomFields] = useState([]);

  useEffect(() => {
    if (selectedNode) {
      setFormData(selectedNode.data || {});
      setCustomFields(selectedNode.data.customFields || []);
    }
  }, [selectedNode]);

  useEffect(() => {
    // Fetch automated actions for automated nodes
    if (selectedNode?.type === 'automatedNode') {
      fetchAutomatedActions();
    }
  }, [selectedNode?.type]);

  const fetchAutomatedActions = async () => {
    try {
      const response = await axios.get(`${API}/automations`);
      setAutomatedActions(response.data);
    } catch (error) {
      console.error('Failed to fetch automated actions:', error);
    }
  };

  if (!selectedNode) return null;

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    updateNode(selectedNode.id, { ...formData, customFields });
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this node?')) {
      deleteNode(selectedNode.id);
    }
  };

  const addCustomField = () => {
    setCustomFields([...customFields, { key: '', value: '' }]);
  };

  const updateCustomField = (index, field, value) => {
    const updated = [...customFields];
    updated[index][field] = value;
    setCustomFields(updated);
  };

  const removeCustomField = (index) => {
    setCustomFields(customFields.filter((_, i) => i !== index));
  };

  const renderNodeForm = () => {
    switch (selectedNode.type) {
      case 'startNode':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title || ''}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Workflow title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description || ''}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Workflow description"
                rows={3}
              />
            </div>
          </>
        );

      case 'taskNode':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title || ''}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Task title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description || ''}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Task description"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="assignee">Assignee *</Label>
              <Input
                id="assignee"
                value={formData.assignee || ''}
                onChange={(e) => handleInputChange('assignee', e.target.value)}
                placeholder="e.g., HR Manager, John Doe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                value={formData.dueDate || ''}
                onChange={(e) => handleInputChange('dueDate', e.target.value)}
              />
            </div>
          </>
        );

      case 'approvalNode':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title || ''}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Approval title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="approverRole">Approver Role *</Label>
              <Select
                value={formData.approverRole || ''}
                onValueChange={(value) => handleInputChange('approverRole', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select approver role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Manager">Manager</SelectItem>
                  <SelectItem value="HRBP">HRBP</SelectItem>
                  <SelectItem value="Director">Director</SelectItem>
                  <SelectItem value="VP">VP</SelectItem>
                  <SelectItem value="C-Level">C-Level</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="autoApproveThreshold">Auto-approve Threshold</Label>
              <Input
                id="autoApproveThreshold"
                type="number"
                value={formData.autoApproveThreshold || ''}
                onChange={(e) => handleInputChange('autoApproveThreshold', e.target.value)}
                placeholder="e.g., 1000"
              />
            </div>
          </>
        );

      case 'automatedNode':
        const selectedAction = automatedActions.find(a => a.id === formData.action);
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title || ''}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Step title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="action">Action *</Label>
              <Select
                value={formData.action || ''}
                onValueChange={(value) => handleInputChange('action', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select an action" />
                </SelectTrigger>
                <SelectContent>
                  {automatedActions.map((action) => (
                    <SelectItem key={action.id} value={action.id}>
                      {action.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedAction && (
                <p className="text-xs text-gray-500">{selectedAction.description}</p>
              )}
            </div>
            {selectedAction && (
              <div className="space-y-2">
                <Label>Action Parameters</Label>
                {selectedAction.params.map((param) => (
                  <div key={param} className="space-y-1">
                    <Label htmlFor={param} className="text-xs text-gray-600">{param}</Label>
                    <Input
                      id={param}
                      value={formData.actionParams?.[param] || ''}
                      onChange={(e) => handleInputChange('actionParams', {
                        ...(formData.actionParams || {}),
                        [param]: e.target.value,
                      })}
                      placeholder={`Enter ${param}`}
                      className="h-8 text-sm"
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        );

      case 'endNode':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="message">End Message *</Label>
              <Textarea
                id="message"
                value={formData.message || ''}
                onChange={(e) => handleInputChange('message', e.target.value)}
                placeholder="Workflow completion message"
                rows={3}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="generateSummary"
                checked={formData.generateSummary || false}
                onCheckedChange={(checked) => handleInputChange('generateSummary', checked)}
              />
              <Label htmlFor="generateSummary" className="cursor-pointer">
                Generate Summary
              </Label>
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex-1 flex flex-col border-t border-gray-200">
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">Node Configuration</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={clearSelection}
          className="h-7 w-7 p-0"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="text-xs text-gray-500 mb-4">
          Node ID: {selectedNode.id}
        </div>

        {renderNodeForm()}

        {/* Custom Fields */}
        {(selectedNode.type === 'startNode' || selectedNode.type === 'taskNode') && (
          <div className="space-y-2 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <Label>Custom Fields</Label>
              <Button
                variant="outline"
                size="sm"
                onClick={addCustomField}
                className="h-7 text-xs"
              >
                Add Field
              </Button>
            </div>
            {customFields.map((field, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={field.key}
                  onChange={(e) => updateCustomField(index, 'key', e.target.value)}
                  placeholder="Key"
                  className="h-8 text-sm"
                />
                <Input
                  value={field.value}
                  onChange={(e) => updateCustomField(index, 'value', e.target.value)}
                  placeholder="Value"
                  className="h-8 text-sm"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeCustomField(index)}
                  className="h-8 w-8 p-0"
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-200 bg-gray-50 space-y-2">
        <Button
          onClick={handleSave}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
          size="sm"
        >
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
        <Button
          onClick={handleDelete}
          variant="destructive"
          className="w-full"
          size="sm"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete Node
        </Button>
      </div>
    </div>
  );
};

export default ConfigPanel;