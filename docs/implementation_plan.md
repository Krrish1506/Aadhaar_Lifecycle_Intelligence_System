# Implementation Plan: Approval Workflow & Regional Analytics Fix

## 1. Goal
Fix the regional data display in the Anomaly Detection panel and correctly implement the role-based approval workflow (Citizen -> Operator -> Admin).

## 2. Proposed Changes

### [Frontend] Anomaly Detection Dashboard Fix

#### [MODIFY] [AnomalyDetectionPanel.jsx](file:///C:/Users/KRRISH/.vscode/codes/Hackathon/Aadhaar hackathon/frontend/src/components/admin/AnomalyDetectionPanel.jsx)
- **Regional Stats Card Fix:** Currently, the four cards at the top show national summary data regardless of region selection. I will update these to use the filtered counts:
    - Replace `summary.total_anomalies` with `totalAnomalies` from the API root.
    - Replace `summary.critical_count` with `criticalCount` from the API root.
    - Similarly for Suspicious and Monitor counts.
- **Dynamic Header:** Add " - {state} {district}" to the summary heading.

### [Backend] Approval Workflow Refinement

#### [MODIFY] [approval_workflow_service.py](file:///C:/Users/KRRISH/.vscode/codes/Hackathon/Aadhaar hackathon/backend/app/services/approval_workflow_service.py)
- **Role-Based Filtering:** Update `get_pending_requests(citizen_id=None)` to `get_pending_requests(role=None, citizen_id=None)`.
    - If `role="OPERATOR"`, only return requests with status `PENDING`.
    - If `role="ADMIN"`, only return requests with status `PENDING_APPROVAL`.
- **Status State Machine:** Ensure clear transitions: `PENDING` -> `PENDING_APPROVAL` -> `APPROVED`/`REJECTED`.

#### [MODIFY] [operator.py](file:///C:/Users/KRRISH/.vscode/codes/Hackathon/Aadhaar hackathon/backend/app/routes/operator.py)
- Update `get_pending_citizen_requests` to call `ApprovalWorkflowService.get_pending_requests(role="OPERATOR")`.

#### [MODIFY] [admin.py](file:///C:/Users/KRRISH/.vscode/codes/Hackathon/Aadhaar hackathon/backend/app/routes/admin.py)
- Update `get_pending_approvals` to call `ApprovalWorkflowService.get_pending_requests(role="ADMIN")`.

## 3. Verification Plan

### Manual Verification
1.  **Anomaly Detection:** Select different states (e.g., Delhi vs Gujarat) and verify the 4 stats cards change to show local counts (e.g., 0 for Delhi, 1 for Gujarat).
2.  **Workflow Test:**
    - Citizen submits request.
    - Operator sees request in "Pending" list.
    - Operator forwards to Admin.
    - Operator's "Pending" list becomes empty (or shows "Pending Approval").
    - Admin sees request in "Pending" list.
    - Admin approves.
    - Citizen sees "Approved" in their timeline.
