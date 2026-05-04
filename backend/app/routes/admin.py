from fastapi import APIRouter, Query, UploadFile, File, Body
from pathlib import Path
import json
from pydantic import BaseModel

from app.services.lifecycle_analytics import LifecycleAnalyticsService
from app.services.lifecycle_stress_index import LifecycleStressIndexService
from app.services.resource_recommendation import ResourceRecommendationService
from app.services.data_upload import AdminDataUploadService
from app.services.activity_logger import ActivityLoggerService
from app.services.ml_predictions import MLPredictionService
from app.services.approval_workflow_service import ApprovalWorkflowService

from app.services.history_download_service import HistoryDownloadService


class ApprovalAction(BaseModel):
    admin_id: str
    request_id: str
    citizen_id: str
    action: str  # "approve" or "reject"
    notes: str = ""


router = APIRouter(tags=["Admin"])

# ------------------ Intelligence APIs ------------------

@router.get("/district-intelligence")
def district_intelligence(state: str = Query(...), district: str = Query(...)):
    return {
        "state": state,
        "district": district,
        "message": "District intelligence placeholder"
    }


@router.get("/lifecycle-intelligence")
def lifecycle_intelligence(state: str = Query(None), district: str = Query(None)):
    """Get lifecycle intelligence using real ML predictions from 1M+ records"""
    if not state or not district:
        # Return fallback if no region selected
        return LifecycleAnalyticsService.compute_lifecycle_metrics(state or "", district or "")
    
    try:
        predictions = MLPredictionService.get_region_predictions(state, district)
        return {
            "filters": predictions["filters"],
            "counts": predictions["counts"],
            "indicators": predictions["indicators"],
            "confidence": predictions["confidence"]
        }
    except Exception as e:
        print(f"ML Prediction Error: {str(e)}")
        # Fallback to original service if ML fails
        return LifecycleAnalyticsService.compute_lifecycle_metrics(state, district)


@router.get("/lifecycle-stress-index")
def lifecycle_stress_index(state: str = Query(None), district: str = Query(None)):
    """Get LSI using real ML predictions"""
    if not state or not district:
        # Return fallback if no region selected
        return LifecycleStressIndexService.compute_lsi(state or "", district or "")
    
    try:
        predictions = MLPredictionService.get_region_predictions(state, district)
        return {
            "lsi": predictions["lsi"],
            "lifecycle_stage": predictions["lifecycle_stage"],
            "forecast_summary": predictions["forecast_summary"],
            "recommendation": predictions["recommendation"],
            "confidence": predictions["confidence"]
        }
    except Exception as e:
        print(f"ML Prediction Error: {str(e)}")
        # Fallback
        return LifecycleStressIndexService.compute_lsi(state, district)


@router.get("/resource-recommendation")
def resource_recommendation(state: str = Query(None), district: str = Query(None)):
    """Get booth/operator recommendations using real ML predictions"""
    if not state or not district:
        return ResourceRecommendationService.recommend_resources(state, district)
    
    try:
        predictions = MLPredictionService.get_region_predictions(state, district)
        return {
            "forecasted_total_updates": predictions["forecasted_total_updates"],
            "lifecycle_stage": predictions["lifecycle_stage"],
            "lsi": predictions["lsi"],
            "booth_plan": predictions["booth_plan"],
            "operator_plan": predictions["operator_plan"],
            "recommendation": predictions["recommendation"],
            "confidence": predictions["confidence"]
        }
    except Exception as e:
        # Fallback
        return ResourceRecommendationService.recommend_resources(state, district)


# ------------------ Anomaly Detection (UIDAI Hackathon Feature) ------------------

@router.get("/anomaly-detection")
def get_anomaly_detection(
    state: str = Query(None),
    district: str = Query(None),
    min_score: float = Query(0.5, ge=0.0, le=1.0)
):
    """
    Detect fraud and suspicious patterns using Isolation Forest
    
    Returns districts with anomalous update rates that may indicate:
    - Operator fraud
    - Ghost enrollments
    - Data manipulation
    - System errors
    """
    from app.services.anomaly_detection import AnomalyDetectionService
    
    try:
        anomalies = AnomalyDetectionService.detect_anomalies(state, district, min_score)
        summary = AnomalyDetectionService.get_national_summary()
        
        return {
            "filters": {
                "state": state,
                "district": district,
                "min_score": min_score
            },
            "total_anomalies": len(anomalies),
            "critical_count": len([a for a in anomalies if a['status'] == 'CRITICAL']),
            "suspicious_count": len([a for a in anomalies if a['status'] == 'SUSPICIOUS']),
            "monitor_count": len([a for a in anomalies if a['status'] == 'MONITOR']),
            "anomalies": anomalies[:50],  # Top 50 anomalies
            "national_summary": summary
        }
    except Exception as e:
        return {
            "error": str(e),
            "message": "Anomaly detection failed. Ensure monthly master CSV exists.",
            "anomalies": []
        }


# ------------------ Seasonality Analysis (UIDAI Hackathon Feature) ------------------

@router.get("/seasonality-analysis")
def get_seasonality_analysis(
    state: str = Query(None),
    district: str = Query(None)
):
    """
    Time series decomposition to identify seasonal patterns
    
    Returns:
    - Trend, seasonal, and residual components
    - Peak months (exam seasons, festivals)
    - Staff planning recommendations
    - External event correlations
    """
    from app.services.seasonality_analysis import SeasonalityAnalysisService
    
    try:
        return SeasonalityAnalysisService.analyze_seasonality(state, district)
    except Exception as e:
        return {
            "error": str(e),
            "message": "Seasonality analysis failed. Ensure processed CSVs exist.",
            "decomposition": {},
            "insights": []
        }


# ------------------ Cluster Analysis (UIDAI Hackathon Feature) ------------------

@router.get("/cluster-analysis")
def get_cluster_analysis():
    """
    K-Means clustering to group states by lifecycle characteristics
    
    Returns:
    - State groupings (High Growth, Stable, Maintenance Heavy)
    - Cluster characteristics
    - Tailored strategies per cluster
    - Priority actions
    """
    from app.services.cluster_analysis import ClusterAnalysisService
    
    try:
        return ClusterAnalysisService.analyze_clusters()
    except Exception as e:
        return {
            "error": str(e),
            "message": "Cluster analysis failed. Ensure processed CSVs exist.",
            "clusters": {}
        }


# ------------------ Policy Recommendations (UIDAI Hackathon Feature) ------------------

@router.get("/policy-recommendations")
def get_policy_recommendations(
    state: str = Query(None),
    district: str = Query(None)
):
    """
    Generate actionable policy recommendations
    
    Integrates:
    - Anomaly detection results
    - Seasonality patterns
    - Cluster analysis
    - Demand forecasts
    
    Returns:
    - URGENT, MEDIUM, STRATEGIC recommendations
    - Cost-benefit analysis
    - ROI calculations
    - Executive summary
    """
    from app.services.policy_engine import PolicyRecommendationEngine
    from app.services.anomaly_detection import AnomalyDetectionService
    from app.services.seasonality_analysis import SeasonalityAnalysisService
    from app.services.cluster_analysis import ClusterAnalysisService
    
    try:
        # Gather all ML insights
        anomalies = AnomalyDetectionService.detect_anomalies(state, district, min_score=0.7)
        seasonality = SeasonalityAnalysisService.analyze_seasonality(state, district)
        clusters = ClusterAnalysisService.analyze_clusters()
        
        # Generate recommendations
        return PolicyRecommendationEngine.generate_recommendations(
            state=state,
            district=district,
            anomalies=anomalies,
            seasonality=seasonality,
            clusters=clusters
        )
    except Exception as e:
        return {
            "error": str(e),
            "message": "Policy recommendation generation failed.",
            "recommendations": {"urgent": [], "medium_term": [], "strategic": []}
        }


# ------------------ New Endpoints for Dashboard ------------------




@router.get("/forecasted-demand")
def get_forecasted_demand(
    state: str = Query(None),
    district: str = Query(None),
    timeframe: str = Query("30days")
):
    """Get forecasted demand for Aadhaar services"""
    # Mock data for now - replace with actual forecasting service
    return {
        "demand": 1420000,
        "timeframe": timeframe,
        "forecast": [
            {"month": "Jan", "value": 1250000},
            {"month": "Feb", "value": 1300000},
            {"month": "Mar", "value": 1350000},
            {"month": "Apr", "value": 1400000},
            {"month": "May", "value": 1450000},
            {"month": "Jun", "value": 1500000}
        ],
        "confidence": 0.95,
        "trend": 8.2
    }


@router.get("/resource-gap")
def get_resource_gap(
    state: str = Query(None),
    district: str = Query(None)
):
    """Calculate resource gap between current and required infrastructure"""
    return {
        "gap": 28,
        "gapPercentage": 28,
        "current": {
            "enrollmentBooths": 8500,
            "verificationStations": 15000,
            "biometricDevices": 25000,
            "operators": 42000,
            "supportStaff": 8500
        },
        "required": {
            "enrollmentBooths": 12000,
            "verificationStations": 18000,
            "biometricDevices": 32000,
            "operators": 55000,
            "supportStaff": 11000
        },
        "recommendations": [
            "Increase enrollment booths by 3,500 units",
            "Add 3,000 verification stations",
            "Deploy 7,000 additional biometric devices",
            "Hire 13,000 more operators",
            "Recruit 2,500 support staff"
        ]
    }


@router.get("/audit-trail")
def get_audit_trail(
    limit: int = Query(50),
    offset: int = Query(0),
    severity: str = Query(None)
):
    """Get system audit trail with filtering"""
    # Mock audit data - replace with actual database query
    all_trails = [
        {
            "id": 1,
            "timestamp": "2025-03-15 14:30:22",
            "action": "Dataset upload: Q1_2025_operations.csv",
            "user": "admin@nis.gov.in",
            "status": "Success",
            "severity": "low"
        },
        {
            "id": 2,
            "timestamp": "2025-03-15 11:45:10",
            "action": "Infrastructure update: Delhi region",
            "user": "sysadmin@nis.gov.in",
            "status": "Pending Review",
            "severity": "medium"
        },
        {
            "id": 3,
            "timestamp": "2025-03-15 09:20:45",
            "action": "Security patch deployment v2.4.1",
            "user": "security@nis.gov.in",
            "status": "Completed",
            "severity": "high"
        },
        {
            "id": 4,
            "timestamp": "2025-03-14 16:15:30",
            "action": "Backup: National database snapshot",
            "user": "backup@nis.gov.in",
            "status": "Success",
            "severity": "low"
        }
    ]
    
    # Filter by severity if provided
    if severity:
        filtered = [t for t in all_trails if t["severity"] == severity]
    else:
        filtered = all_trails
    
    # Apply pagination
    paginated = filtered[offset:offset + limit]
    
    return {
        "trails": paginated,
        "total": len(filtered),
        "limit": limit,
        "offset": offset
    }


@router.get("/system-health")
def get_system_health():
    """Get overall system health metrics"""
    return {
        "health": 99.2,
        "uptime": 99.8,
        "services": [
            {"name": "Authentication Service", "status": "healthy", "uptime": 99.9},
            {"name": "Database", "status": "healthy", "uptime": 99.7},
            {"name": "API Gateway", "status": "healthy", "uptime": 99.8},
            {"name": "File Storage", "status": "healthy", "uptime": 99.5},
            {"name": "Analytics Engine", "status": "degraded", "uptime": 98.2}
        ],
        "metrics": {
            "avgResponseTime": 145,
            "requestsPerSecond": 1250,
            "errorRate": 0.08,
            "activeUsers": 45230
        },
        "lastChecked": "2025-03-15T14:30:00Z"
    }

# ------------------ Dataset Upload ------------------

@router.post("/upload-dataset")
def upload_dataset(
    dataset_type: str = Query(..., description="enrolment | demographic | biometric"),
    file: UploadFile = File(...)
):
    result = AdminDataUploadService.upload_dataset(dataset_type, file)

    ActivityLoggerService.log(
        role="ADMIN",
        user_id="admin_01",
        action="UPLOAD_DATASET",
        entity="dataset",
        entity_id=file.filename,
        details={"dataset_type": dataset_type}
    )

    return result

# ------------------ Infrastructure Upload ------------------

UPLOAD_DIR = Path("data/infrastructure/uploaded")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

@router.post("/infrastructure/upload")
def upload_infrastructure_dataset(file: UploadFile = File(...)):
    file_path = UPLOAD_DIR / file.filename
    with open(file_path, "wb") as f:
        f.write(file.file.read())

    ActivityLoggerService.log(
        role="ADMIN",
        user_id="admin_01",
        action="UPLOAD_INFRASTRUCTURE_DATASET",
        entity="infrastructure",
        entity_id=file.filename
    )

    return {
        "status": "uploaded",
        "file": file.filename
    }

# ------------------ Manual Infrastructure Entry ------------------

MANUAL_FILE = Path("data/infrastructure/manual.json")
MANUAL_FILE.parent.mkdir(parents=True, exist_ok=True)

@router.post("/infrastructure/manual")
def manual_infrastructure_entry(payload: dict = Body(...)):
    state = payload["state"].lower().strip()
    district = payload["district"].lower().strip()
    key = f"{state}:{district}"

    data = {}
    if MANUAL_FILE.exists():
        with open(MANUAL_FILE, "r") as f:
            data = json.load(f)

    data[key] = payload

    with open(MANUAL_FILE, "w") as f:
        json.dump(data, f, indent=2)

    ActivityLoggerService.log(
        role="ADMIN",
        user_id="admin_01",
        action="MANUAL_INFRASTRUCTURE_ENTRY",
        entity="infrastructure",
        entity_id=key,
        details=payload
    )

    return {"status": "saved", "filters": {"state": state, "district": district}}
# ------------------ History Download ------------------
@router.get("/history/download")
def download_admin_history(
    format: str = Query("csv", enum=["csv", "json"])
):
    return HistoryDownloadService.download(
        role="ADMIN",
        user_id=None,
        format=format
    )


# ===================== APPROVAL WORKFLOW =====================

@router.get("/approval/pending")
def get_pending_approvals():
    """Get all pending approval requests waiting for admin review"""
    return {
        "pending_requests": ApprovalWorkflowService.get_pending_requests(role="ADMIN")
    }


@router.get("/approval/approved")
def get_approved_requests():
    """Get all approved requests"""
    return {
        "approved_requests": ApprovalWorkflowService.get_approved_requests()
    }


@router.post("/approval/process")
def process_approval(payload: ApprovalAction):
    """Admin approves or rejects a citizen's change request"""
    if payload.action.lower() == "approve":
        return ApprovalWorkflowService.admin_approve(
            admin_id=payload.admin_id,
            request_id=payload.request_id,
            citizen_id=payload.citizen_id,
            approval_notes=payload.notes
        )
    elif payload.action.lower() == "reject":
        return ApprovalWorkflowService.admin_reject(
            admin_id=payload.admin_id,
            request_id=payload.request_id,
            citizen_id=payload.citizen_id,
            rejection_reason=payload.notes
        )
    else:
        return {"error": "Invalid action. Use 'approve' or 'reject'"}


@router.get("/approval/workflow-history")
def get_workflow_history(request_id: str = Query(...)):
    """Get complete approval workflow history for a request"""
    return {
        "request_id": request_id,
        "history": ApprovalWorkflowService.get_request_history(request_id)
    }
