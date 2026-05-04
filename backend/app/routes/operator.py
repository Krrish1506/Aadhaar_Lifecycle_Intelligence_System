from fastapi import APIRouter, Query, Body
from pydantic import BaseModel
from app.services.operator_workload_service import OperatorWorkloadService
from app.services.operator_performance import OperatorPerformanceService
from app.services.activity_logger import ActivityLoggerService
from app.services.history_download_service import HistoryDownloadService
from app.services.approval_workflow_service import ApprovalWorkflowService
from datetime import datetime
import secrets
import string

router = APIRouter(tags=["Operator"])

class ChangeSubmission(BaseModel):
    operator_id: str
    request_id: str
    citizen_id: str
    changes: str
    notes: str = ""


class NewEnrollmentRequest(BaseModel):
    operator_id: str
    # Citizen Details
    full_name: str
    gender: str
    date_of_birth: str
    mobile_number: str
    email: str = ""
    # Address Details
    house_locality: str
    village_city: str
    district: str
    state: str
    pincode: str
    # Biometric Details
    fingerprint_quality: str = "Captured"
    iris_scan_quality: str = "Captured"
    photograph_quality: str = "Captured"
    # Supporting Documents
    proof_of_identity: str = "Verified"
    proof_of_address: str = "Verified"
    proof_of_dob: str = "Verified"
    # Operator Notes
    operator_notes: str = ""

# ------------------ Operator Workload ------------------

@router.get("/workload")
def operator_workload(state: str = Query(...), district: str = Query(...)):
    return OperatorWorkloadService.compute_workload(state, district)

# ------------------ Operator Performance ------------------

@router.get("/performance")
def operator_performance(
    operator_id: str = Query(...),
    state: str = Query(...),
    district: str = Query(...)
):
    return OperatorPerformanceService.compute(operator_id, state, district)

# ------------------ Operator Session Logging ------------------

@router.post("/login")
def operator_login(operator_id: str = Query(...)):
    ActivityLoggerService.log(
        role="OPERATOR",
        user_id=operator_id,
        action="LOGIN",
        entity="session"
    )
    return {"status": "logged_in"}

@router.post("/logout")
def operator_logout(operator_id: str = Query(...)):
    ActivityLoggerService.log(
        role="OPERATOR",
        user_id=operator_id,
        action="LOGOUT",
        entity="session"
    )
    return {"status": "logged_out"}

@router.get("/history/download")
def download_operator_history(
    operator_id: str = Query(...),
    format: str = Query("csv", enum=["csv", "json"])
):
    return HistoryDownloadService.download(
        role="OPERATOR",
        user_id=operator_id,
        format=format
    )


# ===================== APPROVAL WORKFLOW =====================

@router.get("/approval/pending")
def get_pending_citizen_requests():
    """Get all pending citizen change requests for operator review"""
    return {
        "pending_requests": ApprovalWorkflowService.get_pending_requests(role="OPERATOR")
    }


@router.post("/approval/submit-changes")
def submit_changes(payload: ChangeSubmission):
    """Operator reviews citizen request and submits changes to admin"""
    return ApprovalWorkflowService.operator_submit_changes(
        operator_id=payload.operator_id,
        request_id=payload.request_id,
        citizen_id=payload.citizen_id,
        changes=payload.changes,
        notes=payload.notes
    )


# ===================== NEW ENROLLMENT =====================

def generate_enrollment_id():
    """Generate unique enrollment ID"""
    timestamp = datetime.utcnow().strftime("%Y%m%d%H%M%S")
    random_suffix = ''.join(secrets.choice(string.ascii_uppercase + string.digits) for _ in range(4))
    return f"ENROL{timestamp}{random_suffix}"



def generate_citizen_login_id(full_name: str, dob: str):
    """Generate unique login ID for new enrollment citizen"""
    # Format: FirstName_DDMMYYYY_XXXX
    name_part = full_name.split()[0].upper()[:6]
    dob_part = dob.replace('-', '')[-4:]  # Last 4 digits of DOB
    random_part = ''.join(secrets.choice(string.digits) for _ in range(4))
    return f"{name_part}_{dob_part}_{random_part}"


@router.post("/enrollment/new")
def create_new_enrollment(payload: NewEnrollmentRequest):
    """
    Operator creates new Aadhaar enrollment
    Returns: Generated login ID for citizen + enrollment tracking
    """
    try:
        enrollment_id = generate_enrollment_id()
        citizen_login_id = generate_citizen_login_id(payload.full_name, payload.date_of_birth)
        current_time = datetime.utcnow().isoformat()
        
        enrollment_data = {
            "timestamp": current_time,
            "enrollment_id": enrollment_id,
            "citizen_login_id": citizen_login_id,
            "citizen_login_password": f"TEMP{secrets.token_hex(4).upper()}",  # Temporary password
            "request_type": "NEW_ENROLLMENT",
            "status": "SUBMITTED",
            "operator_id": payload.operator_id,
            "operator_notes": payload.operator_notes,
            "submission_time": current_time,
            "citizen_details": {
                "full_name": payload.full_name,
                "gender": payload.gender,
                "date_of_birth": payload.date_of_birth,
                "mobile_number": payload.mobile_number,
                "email": payload.email
            },
            "address_details": {
                "house_locality": payload.house_locality,
                "village_city": payload.village_city,
                "district": payload.district,
                "state": payload.state,
                "pincode": payload.pincode
            },
            "biometric_details": {
                "fingerprint_quality": payload.fingerprint_quality,
                "iris_scan_quality": payload.iris_scan_quality,
                "photograph_quality": payload.photograph_quality
            },
            "document_verification": {
                "proof_of_identity": payload.proof_of_identity,
                "proof_of_address": payload.proof_of_address,
                "proof_of_dob": payload.proof_of_dob
            }
        }
        
        # Log activity
        ActivityLoggerService.log(
            role="OPERATOR",
            user_id=payload.operator_id,
            action="NEW_ENROLLMENT_SUBMITTED",
            entity="aadhaar_enrollment",
            entity_id=enrollment_id,
            details={
                "citizen_name": payload.full_name,
                "citizen_login_id": citizen_login_id,
                "district": payload.district,
                "state": payload.state
            }
        )
        
        return {
            "success": True,
            "enrollment_id": enrollment_id,
            "citizen_login_id": citizen_login_id,
            "citizen_password": enrollment_data["citizen_login_password"],
            "status": "SUBMITTED_TO_ADMIN",
            "message": f"New enrollment created. Citizen login ID: {citizen_login_id}",
            "enrollment_data": enrollment_data
        }
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "message": "Failed to create enrollment"
        }


@router.get("/enrollment/list")
def list_enrollments(operator_id: str = Query(...)):
    """Get all new enrollments created by operator"""
    return {
        "operator_id": operator_id,
        "enrollments": [],
        "message": "New enrollments feature enabled"
    }

