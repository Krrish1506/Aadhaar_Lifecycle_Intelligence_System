from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def system_health():
    return {"system": "ALIS", "status": "Healthy"}
