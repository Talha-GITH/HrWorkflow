# HR Workflow
Built with React, React Flow, ShadCN, Zustand & MSW

This project is a fully functional prototype of an HR Workflow Designer.  
It allows HR teams to visually create and test internal workflows such as onboarding, approvals, and automated tasks — without writing code.

The goal of this build is to demonstrate:
- Strong React architecture
- Scalable component design
- React Flow node customization
- Mock API integration (MSW)
- Dynamic forms per node type
- Workflow simulation and validation

---

## 🚀 Features

### 🧩 Workflow Canvas (React Flow)
- Drag-and-drop workflow building
- Five custom node types:
  - **Start**
  - **Task**
  - **Approval**
  - **Automated Step**
  - **End**
- Connect nodes with edges
- Delete nodes/edges (Delete key)
- Zoom, pan, mini-map, snap-to-grid
- Validation badges (errors / warnings)
- Undo / Redo support
- Import / Export JSON

---

## 🧱 Node Types & Editing

### Start Node
- Title  
- Optional metadata (key/value)

### Task Node
- Title  
- Description  
- Assignee  
- Due date  
- Custom fields (key/value)

### Approval Node
- Approver role  
- Auto-approve threshold  
- Notes

### Automated Step Node
- Title  
- Choose automation action (from API)
- Dynamic parameters (based on action)

### End Node
- Final message  
- Summary flag

Every node type has its own dynamic form, rendered using ShadCN components.

---

## 🔌 Mock API Layer (MSW)

This project uses **Mock Service Worker**, so:
- No backend setup  
- No JSON server  
- No Express server  

APIs intercepted in-browser:

### `GET /automations`
Returns available automation actions:
```json
[
  { "id": "send_email", "label": "Send Email", "params": ["to", "subject"] },
  { "id": "generate_doc", "label": "Generate Document", "params": ["template", "recipient"] }
]
