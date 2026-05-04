from pathlib import Path
from fastapi import UploadFile, HTTPException
import shutil


class AdminDataUploadService:
    """
    Handles admin CSV uploads for Aadhaar datasets.
    """

    BASE_PATH = Path(__file__).resolve().parents[3] / "data" / "processed"

    ALLOWED_DATASETS = {
        "enrolment": "enrolment_master_CLEAN.csv",
        "demographic": "demographic_master_CLEAN.csv",
        "biometric": "biometric_master_CLEAN.csv",
    }

    @staticmethod
    def upload_dataset(dataset_type: str, file: UploadFile):
        # 1️⃣ Validate dataset type
        if dataset_type not in AdminDataUploadService.ALLOWED_DATASETS:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid dataset_type. Allowed: {list(AdminDataUploadService.ALLOWED_DATASETS.keys())}"
            )

        # 2️⃣ Validate file type
        if not file.filename.endswith(".csv"):
            raise HTTPException(
                status_code=400,
                detail="Only CSV files are allowed"
            )

        # 3️⃣ Prepare destination
        AdminDataUploadService.BASE_PATH.mkdir(parents=True, exist_ok=True)
        target_file = (
            AdminDataUploadService.BASE_PATH /
            AdminDataUploadService.ALLOWED_DATASETS[dataset_type]
        )

        # 4️⃣ Save file (overwrite existing)
        try:
            with target_file.open("wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail=f"Failed to save file: {str(e)}"
            )

        # 5️⃣ Success response
        return {
            "dataset_type": dataset_type,
            "filename": file.filename,
            "stored_as": target_file.name,
            "status": "UPLOAD_SUCCESS",
            "message": "Dataset uploaded successfully and will be used immediately",
            "confidence": 0.95
        }
