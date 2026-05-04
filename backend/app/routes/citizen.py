import json
import os
from pathlib import Path
from fastapi import APIRouter, Body, Query
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from app.schemas.request import RequestCreate, RequestResponse
from app.services.request_flow import RequestFlowService
from app.services.activity_logger import ActivityLoggerService
from app.services.history_download_service import HistoryDownloadService
from app.services.approval_workflow_service import ApprovalWorkflowService

router = APIRouter(tags=["Citizen"])


class ChangeRequest(BaseModel):
    citizen_id: str
    request_id: str
    requirements: str


# ===================== CORE REQUEST =====================

@router.post("/request", response_model=RequestResponse)
def create_request(payload: RequestCreate):
    """Submit a new Aadhaar update request"""
    req = RequestFlowService.initiate_request(
        citizen_id=payload.citizen_id,
        request_type=payload.request_type
    )

    ActivityLoggerService.log(
        role="CITIZEN",
        user_id=payload.citizen_id,
        action="SUBMIT_REQUEST",
        entity="aadhaar_request",
        entity_id=req.request_id,
        details={"request_type": payload.request_type}
    )

    return req.__dict__


# ===================== NEW ENDPOINTS (fixing frontend mismatch) =====================

@router.get("/requests")
def get_citizen_requests(citizen_id: str = Query(...)):
    """
    Get all Aadhaar change requests submitted by a citizen.
    Derived from the approval workflow log (approval_workflow.jsonl).
    """
    all_records = ApprovalWorkflowService._load_all_approvals()

    # Group records by request_id for this citizen only
    requests_map: dict = {}
    for record in all_records:
        if record.get("citizen_id") != citizen_id:
            continue
        req_id = record.get("request_id")
        if req_id not in requests_map:
            requests_map[req_id] = []
        requests_map[req_id].append(record)

    # Build one summary entry per request_id
    requests = []
    for req_id, records in requests_map.items():
        first = records[0]
        latest = records[-1]
        requests.append({
            "request_id": req_id,
            "citizen_id": citizen_id,
            "requirements": first.get("requirements", ""),
            "status": latest.get("status", "UNKNOWN"),
            "stage": latest.get("action", ""),
            "submitted_at": first.get("timestamp"),
            "last_updated": latest.get("timestamp"),
        })

    # Sort newest first
    requests.sort(key=lambda x: x["submitted_at"] or "", reverse=True)

    return {
        "citizen_id": citizen_id,
        "total": len(requests),
        "requests": requests,
    }


@router.get("/history")
def get_citizen_history(citizen_id: str = Query(...)):
    """
    Get full activity history for a citizen.
    Reads from audit_logs/activity_logs.jsonl filtered by
    role=CITIZEN and user_id=citizen_id.
    """
    log_file = Path("audit_logs/activity_logs.jsonl")
    logs = []

    if log_file.exists():
        with open(log_file, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                try:
                    record = json.loads(line)
                    if (
                        record.get("role") == "CITIZEN"
                        and record.get("user_id") == citizen_id
                    ):
                        logs.append(record)
                except json.JSONDecodeError:
                    continue

    # Sort newest first
    logs.sort(key=lambda x: x.get("timestamp", ""), reverse=True)

    return {
        "citizen_id": citizen_id,
        "total": len(logs),
        "history": logs,
    }


@router.get("/profile")
def get_citizen_profile(citizen_id: str = Query(...)):
    """
    Get basic profile information for a citizen.
    Resolved from backend/database/users.json.
    Falls back to a minimal derived structure if citizen is not found.
    """
    db_path = os.path.join(
        os.path.dirname(          # routes/
            os.path.dirname(      # app/
                os.path.dirname(  # backend/
                    os.path.abspath(__file__)
                )
            )
        ),
        "database",
        "users.json",
    )

    if os.path.exists(db_path):
        try:
            with open(db_path, "r", encoding="utf-8") as f:
                users = json.load(f)
            for user in users:
                if (
                    user.get("userId") == citizen_id
                    or user.get("username") == citizen_id
                ):
                    profile = user.copy()
                    profile.pop("password", None)  # Never expose the password
                    return {
                        "citizen_id": citizen_id,
                        "profile": profile,
                        "source": "database",
                    }
        except Exception:
            pass  # Fall through to default

    # Fallback: minimal derived structure
    return {
        "citizen_id": citizen_id,
        "profile": {
            "userId": citizen_id,
            "role": "Citizen",
            "isActive": True,
            "note": "Full profile not found in database",
        },
        "source": "derived",
    }


# ===================== HISTORY DOWNLOAD =====================

@router.get("/history/download")
def download_citizen_history(
    citizen_id: str = Query(...),
    format: str = Query("csv", enum=["csv", "json"])
):
    """Download citizen activity history as CSV or JSON"""
    return HistoryDownloadService.download(
        role="CITIZEN",
        user_id=citizen_id,
        format=format
    )


# ===================== APPROVAL WORKFLOW =====================

@router.post("/approval/request-changes")
def request_changes(payload: ChangeRequest):
    """Citizen requests changes to their Aadhaar data"""
    return ApprovalWorkflowService.citizen_request_changes(
        citizen_id=payload.citizen_id,
        request_id=payload.request_id,
        requirements=payload.requirements
    )


@router.get("/approval/pending")
def get_pending_requests(citizen_id: str = Query(...)):
    """Get pending approval requests for this citizen"""
    return {
        "citizen_id": citizen_id,
        "pending": ApprovalWorkflowService.get_pending_requests(role="CITIZEN", citizen_id=citizen_id),
        "approved": ApprovalWorkflowService.get_approved_requests(citizen_id=citizen_id)
    }


@router.get("/approval/history")
def get_approval_history(request_id: str = Query(...)):
    """Get full approval workflow history for a request"""
    return {
        "request_id": request_id,
        "history": ApprovalWorkflowService.get_request_history(request_id)
    }


@router.get("/approval/audit-download")
def download_audit_history(citizen_id: str = Query(...)):
    """Download complete approval workflow audit trail for citizen"""
    pending = ApprovalWorkflowService.get_pending_requests(citizen_id)
    approved = ApprovalWorkflowService.get_approved_requests(citizen_id)

    all_requests = pending + approved
    full_history = []
    for req in all_requests:
        history = ApprovalWorkflowService.get_request_history(req['request_id'])
        full_history.extend(history)

    return {
        "citizen_id": citizen_id,
        "audit_trail": full_history,
        "summary": {
            "total_requests": len(all_requests),
            "pending": len(pending),
            "approved": len(approved),
            "generated_at": str(datetime.utcnow().isoformat())
        }
    }
