# Quick script to fix all path issues in backend services
import re
from pathlib import Path

services_dir = Path("backend/app/services")

# Pattern to match
old_pattern = r'Path\(__file__\)\.parent\.parent\.parent'
new_pattern = 'Path(__file__).resolve().parents[3]'

files_to_fix = [
    "demand_forecasting.py",
    "anomaly_detection.py",
    "seasonality_analysis.py",
    "cluster_analysis.py",
    "ml_predictions.py",
    "lifecycle_analytics.py",
    "infrastructure_service.py",
    "data_upload.py"
]

for filename in files_to_fix:
    filepath = services_dir / filename
    if filepath.exists():
        content = filepath.read_text()
        new_content = re.sub(old_pattern, new_pattern, content)
        if content != new_content:
            filepath.write_text(new_content)
            print(f"✅ Fixed: {filename}")
        else:
            print(f"⏭️  Skipped: {filename} (no changes needed)")
    else:
        print(f"❌ Not found: {filename}")

print("\n🎉 All paths fixed!")
