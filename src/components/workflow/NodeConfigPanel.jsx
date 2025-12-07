import React, { useState, useEffect } from 'react';
import { X, Trash2, Save } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Switch } from '../ui/switch';
import { Card } from '../ui/card';
import { mockAutomations } from '../../mock/mock';

const NodeConfigPanel = ({ node, onClose, onUpdate }) => {
  const [formData, setFormData] = useState(node?.data || {});
  const [customFields, setCustomFields] = useState(node?.data?.customFields || []);

  useEffect(() => {
    setFormData(node?.data || {});
    setCustomFields(node?.data?.customFields || []);
  }, [node]);

  if (!node) return null;

  const handleChange = (field, value) => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);
    onUpdate(node.node.id, newData); // important: node.node.id (your canvas wraps node)
  };

  const addCustomField = () => {
    const newFields = [...customFields, { key: '', value: '' }];
    setCustomFields(newFields);
    handleChange('customFields', newFields);
  };

  const updateCustomField = (index, field, value) => {
    const newFields = [...customFields];
    newFields[index][field] = value;
    setCustomFields(newFields);
    handleChange('customFields', newFields);
  };

  const removeCustomField = (index) => {
    const newFields = customFields.filter((_, i) => i !== index);
    setCustomFields(newFields);
    handleChange('customFields', newFields);
  };

  // ============= FORM RENDERING (UNCHANGED) ==================
  const renderForm = () => {
    switch (node.node.type) {
      case 'startNode':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="label">Start Title *</Label>
              <Input
                id="label"
                value={formData.label || ''}
                onChange={(e) => handleChange('label', e.target.value)}
                placeholder="e.g., Employee Onboarding"
                className="mt-1"
              />
            </div>

            <div>
              <Label>Metadata (Optional)</Label>
              {customFields.map((field, index) => (
                <div key={index} className="flex gap-2 mt-2">
                  <Input
                    placeholder="Key"
                    value={field.key}
                    onChange={(e) => updateCustomField(index, 'key', e.target.value)}
                  />
                  <Input
                    placeholder="Value"
                    value={field.value}
                    onChange={(e) => updateCustomField(index, 'value', e.target.value)}
                  />
                  <Button variant="outline" size="sm" onClick={() => removeCustomField(index)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}

              <Button variant="outline" size="sm" onClick={addCustomField} className="mt-2">
                + Add Metadata
              </Button>
            </div>
          </div>
        );

      case 'taskNode':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="label">Task Title *</Label>
              <Input
                id="label"
                value={formData.label || ''}
                onChange={(e) => handleChange('label', e.target.value)}
                placeholder="e.g., Collect Documents"
                className="mt-1"
              />
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                value={formData.description || ''}
                onChange={(e) => handleChange('description', e.target.value)}
                rows={3}
                placeholder="Describe task..."
              />
            </div>

            <div>
              <Label>Assignee</Label>
              <Input
                value={formData.assignee || ''}
                onChange={(e) => handleChange('assignee', e.target.value)}
                placeholder="e.g., HR Manager"
              />
            </div>

            <div>
              <Label>Due Date</Label>
              <Input
                type="date"
                value={formData.dueDate || ''}
                onChange={(e) => handleChange('dueDate', e.target.value)}
              />
            </div>

            <div>
              <Label>Custom Fields</Label>
              {customFields.map((field, index) => (
                <div key={index} className="flex gap-2 mt-2">
                  <Input
                    placeholder="Field Name"
                    value={field.key}
                    onChange={(e) => updateCustomField(index, 'key', e.target.value)}
                  />
                  <Input
                    placeholder="Value"
                    value={field.value}
                    onChange={(e) => updateCustomField(index, 'value', e.target.value)}
                  />
                  <Button variant="outline" size="sm" onClick={() => removeCustomField(index)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addCustomField} className="mt-2">
                + Add Field
              </Button>
            </div>
          </div>
        );

      case 'approvalNode':
        return (
          <div className="space-y-4">
            <div>
              <Label>Approval Title *</Label>
              <Input
                value={formData.label || ''}
                onChange={(e) => handleChange('label', e.target.value)}
              />
            </div>

            <div>
              <Label>Approver Role *</Label>
              <Select
                value={formData.approverRole || ''}
                onValueChange={(v) => handleChange('approverRole', v)}
              >
                <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Manager">Manager</SelectItem>
                  <SelectItem value="HRBP">HRBP</SelectItem>
                  <SelectItem value="Director">Director</SelectItem>
                  <SelectItem value="VP">VP</SelectItem>
                  <SelectItem value="C-Level">C-Level</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Auto-Approve Threshold</Label>
              <Input
                type="number"
                value={formData.threshold || ''}
                onChange={(e) => handleChange('threshold', e.target.value)}
                placeholder="Optional"
              />
            </div>

            <div>
              <Label>Approval Criteria</Label>
              <Textarea
                value={formData.description || ''}
                onChange={(e) => handleChange('description', e.target.value)}
                rows={3}
              />
            </div>
          </div>
        );

      case 'automatedStepNode':
        return (
          <div className="space-y-4">
            <div>
              <Label>Action Title *</Label>
              <Input
                value={formData.label || ''}
                onChange={(e) => handleChange('label', e.target.value)}
              />
            </div>

            <div>
              <Label>Action Type *</Label>
              <Select
                value={formData.actionType || ''}
                onValueChange={(value) => {
                  const action = mockAutomations.find(a => a.id === value);
                  handleChange('actionType', value);
                  handleChange('action', action?.label || '');
                  handleChange('actionParams', action?.params || []);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select automation" />
                </SelectTrigger>
                <SelectContent>
                  {mockAutomations.map((a) => (
                    <SelectItem key={a.id} value={a.id}>{a.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {formData.actionParams?.length > 0 && (
              <div>
                <Label>Action Parameters</Label>
                <div className="space-y-2 mt-2">
                  {formData.actionParams.map((param, index) => (
                    <Input
                      key={index}
                      placeholder={param}
                      value={formData[`param_${param}`] || ''}
                      onChange={(e) => handleChange(`param_${param}`, e.target.value)}
                    />
                  ))}
                </div>
              </div>
            )}

            <div>
              <Label>Description</Label>
              <Textarea
                value={formData.description || ''}
                onChange={(e) => handleChange('description', e.target.value)}
                rows={3}
              />
            </div>
          </div>
        );

      case 'endNode':
        return (
          <div className="space-y-4">
            <div>
              <Label>End Title *</Label>
              <Input
                value={formData.label || ''}
                onChange={(e) => handleChange('label', e.target.value)}
              />
            </div>

            <div>
              <Label>End Message</Label>
              <Textarea
                value={formData.message || ''}
                onChange={(e) => handleChange('message', e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex justify-between items-center">
              <div>
                <Label>Generate Summary</Label>
                <p className="text-xs text-slate-500">Create summary when finished</p>
              </div>
              <Switch
                checked={formData.summary || false}
                onCheckedChange={(v) => handleChange('summary', v)}
              />
            </div>
          </div>
        );

      default:
        return <div>Unknown node type</div>;
    }
  };

  // ======================================================
  // 👉 ADDED: Save + Delete Buttons (NO CODE REMOVED)
  // ======================================================

  return (
    <div className="w-96 bg-white border-l border-slate-200 p-4 overflow-y-auto h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-900">Configure Node</h2>

        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <Card className="p-4 mb-4 bg-slate-50">
        <div className="text-sm font-medium text-slate-900 mb-1">
          {node.node.type.replace(/Node$/, '').replace(/([A-Z])/g, ' $1').trim()}
        </div>
        <div className="text-xs text-slate-600">Node ID: {node.node.id}</div>
      </Card>

      {renderForm()}

      {/* Save / Delete Buttons */}
      <div className="flex justify-between gap-2 mt-6 pt-4 border-t border-slate-200">
        <Button
          className="flex-1"
          onClick={() => node.save?.()}
        >
          <Save className="h-4 w-4 mr-2" />
          Save Node
        </Button>

        <Button
          variant="destructive"
          className="flex-1"
          onClick={() => node.delete?.()}
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Delete Node
        </Button>
      </div>
    </div>
  );
};

export default NodeConfigPanel;
