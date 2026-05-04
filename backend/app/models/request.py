from enum import Enum
from datetime import datetime
from typing import Optional


class RequestStatus(str, Enum):
    INITIATED = "INITIATED"
    SUBMITTED = "SUBMITTED"
    UNDER_REVIEW = "UNDER_REVIEW"
    CLARIFICATION = "CLARIFICATION"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"
    COMPLETED = "COMPLETED"


class ApprovalStatus(str, Enum):
    """Approval workflow status"""
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"


class AadhaarUpdateRequest:
    def __init__(
        self,
        request_id: str,
        citizen_id: str,
        request_type: str,
        status: RequestStatus,
        created_at: datetime,
        updated_at: datetime,
        operator_id: Optional[str] = None,
        admin_id: Optional[str] = None,
        approval_status: str = "PENDING",
        citizen_requirements: str = "",
        operator_changes: str = "",
        operator_notes: str = "",
        admin_notes: str = "",
        submitted_by_operator_at: Optional[datetime] = None,
        approved_by_admin_at: Optional[datetime] = None
    ):
        self.request_id = request_id
        self.citizen_id = citizen_id
        self.request_type = request_type
        self.status = status
        self.created_at = created_at
        self.updated_at = updated_at
        self.operator_id = operator_id
        self.admin_id = admin_id
        self.approval_status = approval_status
        self.citizen_requirements = citizen_requirements
        self.operator_changes = operator_changes
        self.operator_notes = operator_notes
        self.admin_notes = admin_notes
        self.submitted_by_operator_at = submitted_by_operator_at
        self.approved_by_admin_at = approved_by_admin_at
