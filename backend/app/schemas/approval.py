from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime

class ChangeRequest(BaseModel):
    citizen_id: str
    request_id: str
    requirements: str

class OperatorSubmission(BaseModel):
    operator_id: str
    request_id: str
    citizen_id: str
    changes: str
    notes: Optional[str] = ""

class AdminProcess(BaseModel):
    admin_id: str
    request_id: str
    citizen_id: str
    action: str  # 'approve' or 'reject'
    notes: Optional[str] = ""

class ApprovalRequest(BaseModel):
    request_id: str
    citizen_id: str
    requirements: str
    operator_id: Optional[str] = None
    changes: Optional[str] = None
    notes: Optional[str] = None
    admin_id: Optional[str] = None
    admin_notes: Optional[str] = None
    status: str  # PENDING, SUBMITTED_BY_OPERATOR, APPROVED, REJECTED
    timestamp: str
    updated_at: str

class ApprovalResponse(BaseModel):
    status: str
    message: str
    data: Optional[Dict] = None
