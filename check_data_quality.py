"""
Data Quality Check Script
Validates the 3 processed CSVs for ML readiness
"""

import pandas as pd
from pathlib import Path

def check_data_quality():
    base_path = Path("data/processed")
    
    files = {
        "Enrolment": "enrolment_master_CLEAN.csv",
        "Demographic": "demographic_master_CLEAN.csv",
        "Biometric": "biometric_master_CLEAN.csv"
    }
    
    print("=" * 70)
    print("📊 DATA QUALITY CHECK FOR ML TRAINING")
    print("=" * 70)
    
    for name, filename in files.items():
        filepath = base_path / filename
        
        if not filepath.exists():
            print(f"\n❌ {name}: FILE NOT FOUND at {filepath}")
            continue
        
        df = pd.read_csv(filepath)
        
        print(f"\n{'='*70}")
        print(f"📁 {name} ({filename})")
        print(f"{'='*70}")
        
        # Basic stats
        print(f"  Records: {len(df):,}")
        print(f"  Columns: {len(df.columns)}")
        print(f"  Column Names: {list(df.columns)}")
        
        # Missing values
        missing = df.isnull().sum()
        total_missing = missing.sum()
        print(f"\n  Missing Values: {total_missing:,} ({total_missing/df.size*100:.2f}%)")
        if total_missing > 0:
            print("  Columns with missing:")
            for col, count in missing[missing > 0].items():
                print(f"    - {col}: {count:,} ({count/len(df)*100:.2f}%)")
        
        # Date range
        if 'date' in df.columns:
            df['date'] = pd.to_datetime(df['date'], errors='coerce')
            print(f"\n  Date Range: {df['date'].min()} to {df['date'].max()}")
            print(f"  Date Span: {(df['date'].max() - df['date'].min()).days} days")
        
        # State and District
        if 'state' in df.columns:
            print(f"\n  Unique States: {df['state'].nunique()}")
            print(f"  Top 5 States: {df['state'].value_counts().head().to_dict()}")
        
        if 'district' in df.columns:
            print(f"  Unique Districts: {df['district'].nunique()}")
        
        # Numeric columns summary
        numeric_cols = df.select_dtypes(include=['int64', 'float64']).columns
        if len(numeric_cols) > 0:
            print(f"\n  Numeric Columns Summary:")
            for col in numeric_cols:
                print(f"    {col}:")
                print(f"      Min: {df[col].min():,.0f}")
                print(f"      Max: {df[col].max():,.0f}")
                print(f"      Mean: {df[col].mean():,.0f}")
                print(f"      Sum: {df[col].sum():,.0f}")
        
        # ML Readiness Check
        print(f"\n  ✅ ML READINESS:")
        checks = []
        checks.append(("Sufficient records (>1000)", len(df) > 1000))
        checks.append(("Has date column", 'date' in df.columns))
        checks.append(("Has state column", 'state' in df.columns))
        checks.append(("Has district column", 'district' in df.columns))
        checks.append(("Low missing values (<5%)", total_missing/df.size < 0.05))
        checks.append(("Has numeric features", len(numeric_cols) > 0))
        
        for check_name, passed in checks:
            status = "✅" if passed else "❌"
            print(f"    {status} {check_name}")
        
        ml_ready = all(passed for _, passed in checks)
        print(f"\n  {'✅ READY FOR ML' if ml_ready else '❌ NOT READY FOR ML'}")
    
    print("\n" + "=" * 70)
    print("✅ DATA QUALITY CHECK COMPLETE")
    print("=" * 70)

if __name__ == "__main__":
    check_data_quality()
