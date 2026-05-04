import json
from pathlib import Path
from datetime import datetime
from typing import Optional, List, Dict
from app.models.request import AadhaarUpdateRequest, ApprovalStatus, RequestStatus
from app.services.activity_logger import ActivityLoggerService


class ApprovalWorkflowService:
    """
    Manages the approval workflow:
    1️⃣ Citizen requests changes
    2️⃣ Operator reviews and submits changes
    3️⃣ Admin approves/rejects and updates all profiles
    """

    APPROVAL_FILE = Path("audit_logs/approval_workflow.jsonl")

    @staticmethod
    def _ensure_file():
        """Create approval log file if it doesn't exist"""
        ApprovalWorkflowService.APPROVAL_FILE.parent.mkdir(exist_ok=True)
        ApprovalWorkflowService.APPROVAL_FILE.touch(exist_ok=True)

    @staticmethod
    def _load_all_approvals() -> List[Dict]:
        """Load all approval records"""
        ApprovalWorkflowService._ensure_file()
        records = []
        try:
            with open(ApprovalWorkflowService.APPROVAL_FILE, "r", encoding="utf-8") as f:
                for line in f:
                    if line.strip():
                        records.append(json.loads(line))
        except:
            pass
        return records

    @staticmethod
    def _save_approval(record: Dict):
        """Save approval record"""
        ApprovalWorkflowService._ensure_file()
        with open(ApprovalWorkflowService.APPROVAL_FILE, "a", encoding="utf-8") as f:
            f.write(json.dumps(record) + "\n")

    @staticmethod
    def citizen_request_changes(
        citizen_id: str,
        request_id: str,
        requirements: str
    ) -> Dict:
        """
        Citizen requests changes to their Aadhaar data
        """
        record = {
            "timestamp": datetime.utcnow().isoformat(),
            "action": "CITIZEN_REQUEST",
            "request_id": request_id,
            "citizen_id": citizen_id,
            "requirements": requirements,
            "status": "PENDING"
        }

        ApprovalWorkflowService._save_approval(record)

        # Log activity
        ActivityLoggerService.log(
            role="CITIZEN",
            user_id=citizen_id,
            action="REQUEST_CHANGES",
            entity="aadhaar_request",
            entity_id=request_id,
            details={"requirements": requirements}
        )

        return {
            "request_id": request_id,
            "status": "PENDING",
            "message": "Changes requested successfully. Waiting for operator review."
        }

    @staticmethod
    def operator_submit_changes(
        operator_id: str,
        request_id: str,
        citizen_id: str,
        changes: str,
        notes: str = ""
    ) -> Dict:
        """
        Operator reviews citizen request and submits changes to admin
        """
        record = {
            "timestamp": datetime.utcnow().isoformat(),
            "action": "OPERATOR_SUBMIT",
            "request_id": request_id,
            "citizen_id": citizen_id,
            "operator_id": operator_id,
            "changes": changes,
            "notes": notes,
            "status": "PENDING_APPROVAL"
        }

        ApprovalWorkflowService._save_approval(record)

        # Log activity
        ActivityLoggerService.log(
            role="OPERATOR",
            user_id=operator_id,
            action="SUBMIT_CHANGES",
            entity="aadhaar_request",
            entity_id=request_id,
            details={"changes": changes, "notes": notes}
        )

        return {
            "request_id": request_id,
            "status": "PENDING_APPROVAL",
            "message": "Changes submitted to admin for approval."
        }

    @staticmethod
    def admin_approve(
        admin_id: str,
        request_id: str,
        citizen_id: str,
        approval_notes: str = ""
    ) -> Dict:
        """
        Admin approves the changes and broadcasts update to all three profiles
        """
        record = {
            "timestamp": datetime.utcnow().isoformat(),
            "action": "ADMIN_APPROVE",
            "request_id": request_id,
            "citizen_id": citizen_id,
            "admin_id": admin_id,
            "status": "APPROVED",
            "notes": approval_notes
        }

        ApprovalWorkflowService._save_approval(record)

        # Log activity
        ActivityLoggerService.log(
            role="ADMIN",
            user_id=admin_id,
            action="APPROVE_REQUEST",
            entity="aadhaar_request",
            entity_id=request_id,
            details={"notes": approval_notes}
        )

        return {
            "request_id": request_id,
            "status": "APPROVED",
            "message": "Request approved. Updates reflected on all profiles.",
            "updated_at": datetime.utcnow().isoformat()
        }

    @staticmethod
    def admin_reject(
        admin_id: str,
        request_id: str,
        citizen_id: str,
        rejection_reason: str = ""
    ) -> Dict:
        """
        Admin rejects the changes
        """
        record = {
            "timestamp": datetime.utcnow().isoformat(),
            "action": "ADMIN_REJECT",
            "request_id": request_id,
            "citizen_id": citizen_id,
            "admin_id": admin_id,
            "status": "REJECTED",
            "reason": rejection_reason
        }

        ApprovalWorkflowService._save_approval(record)

        # Log activity
        ActivityLoggerService.log(
            role="ADMIN",
            user_id=admin_id,
            action="REJECT_REQUEST",
            entity="aadhaar_request",
            entity_id=request_id,
            details={"reason": rejection_reason}
        )

        return {
            "request_id": request_id,
            "status": "REJECTED",
            "message": "Request rejected.",
            "reason": rejection_reason
        }

    @staticmethod
    def get_pending_requests(role: Optional[str] = None, citizen_id: Optional[str] = None) -> List[Dict]:
        """
        Get all pending approval requests
        - For citizen: only their requests
        - For operator: requests waiting for their review (status PENDING)
        - For admin: requests awaiting approval (status PENDING_APPROVAL)
        """
        all_records = ApprovalWorkflowService._load_all_approvals()
        
        # Group by request_id and get latest status
        requests_map = {}
        for record in all_records:
            req_id = record.get("request_id")
            if req_id not in requests_map:
                requests_map[req_id] = []
            requests_map[req_id].append(record)

        pending = []
        for req_id, records in requests_map.items():
            latest = records[-1]  # Get latest record for this request
            
            # Filter by citizen if provided
            if citizen_id and latest.get("citizen_id") != citizen_id:
                continue
            
            # Role-based status filtering
            is_pending = False
            if role == "OPERATOR":
                is_pending = latest.get("status") == "PENDING"
            elif role == "ADMIN":
                is_pending = latest.get("status") == "PENDING_APPROVAL"
            else:
                # Default behavior for citizen or general view
                is_pending = latest.get("status") in ["PENDING", "PENDING_APPROVAL"]

            if is_pending:
                pending.append({
                    "request_id": req_id,
                    "citizen_id": latest.get("citizen_id"),
                    "operator_id": latest.get("operator_id"),
                    "requirements": latest.get("requirements", ""),
                    "changes": latest.get("changes", ""),
                    "notes": latest.get("notes", ""),
                    "status": latest.get("status"),
                    "action": latest.get("action"),
                    "timestamp": latest.get("timestamp")
                })

        return pending

    @staticmethod
    def get_approved_requests(citizen_id: Optional[str] = None) -> List[Dict]:
        """
        Get all approved requests
        """
        all_records = ApprovalWorkflowService._load_all_approvals()
        
        requests_map = {}
        for record in all_records:
            req_id = record.get("request_id")
            if req_id not in requests_map:
                requests_map[req_id] = []
            requests_map[req_id].append(record)

        approved = []
        for req_id, records in requests_map.items():
            latest = records[-1]
            
            if citizen_id and latest.get("citizen_id") != citizen_id:
                continue
            
            if latest.get("status") == "APPROVED":
                approved.append({
                    "request_id": req_id,
                    "citizen_id": latest.get("citizen_id"),
                    "admin_id": latest.get("admin_id"),
                    "requirements": "",
                    "changes": "",
                    "notes": latest.get("notes", ""),
                    "status": "APPROVED",
                    "timestamp": latest.get("timestamp")
                })

        return approved

    @staticmethod
    def get_request_history(request_id: str) -> List[Dict]:
        """
        Get full workflow history for a specific request
        """
        all_records = ApprovalWorkflowService._load_all_approvals()
        return [r for r in all_records if r.get("request_id") == request_id]
