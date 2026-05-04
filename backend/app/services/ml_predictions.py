"""
ML Prediction Service for UIDAI Hackathon 2026
Uses 1M+ real Aadhaar records for predictions

This service processes processed CSV files to generate:
- Lifecycle analytics (enrollment, demographic, biometric counts)
- LSI (Lifecycle Stress Index) calculations
- Booth and operator requirement predictions
- Trend-based forecasting for 12 months ahead
"""

import pandas as pd
import numpy as np
from pathlib import Path
from typing import Dict, List, Tuple, Optional
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)

class MLPredictionService:
    """
    ML-powered prediction service using real Aadhaar data
    Processes 1M+ enrollment, 2M+ demographic, 1.8M+ biometric records
    """
    
    BASE_PATH = Path(__file__).resolve().parents[3] / "data" / "processed"
    
    # Cache for loaded data (performance optimization)
    _cache = {}
    _cache_timestamp = None
    CACHE_DURATION = timedelta(hours=1)
    
    @classmethod
    def _load_csv_cached(cls, filename: str) -> pd.DataFrame:
        """Load CSV with caching for performance"""
        cache_key = filename
        current_time = datetime.now()
        
        # Check if cache is valid
        if (cache_key in cls._cache and 
            cls._cache_timestamp and 
            current_time - cls._cache_timestamp < cls.CACHE_DURATION):
            logger.info(f"Using cached data for {filename}")
            return cls._cache[cache_key].copy()
        
        # Load fresh data
        logger.info(f"Loading {filename} from disk...")
        filepath = cls.BASE_PATH / filename
        df = pd.read_csv(filepath)
        
        # Preprocess
        df['date'] = pd.to_datetime(df['date'])
        df['state'] = df['state'].astype(str).str.lower().str.strip()
        df['district'] = df['district'].astype(str).str.lower().str.strip()
        
        # Cache it
        cls._cache[cache_key] = df
        cls._cache_timestamp = current_time
        
        logger.info(f"Loaded {len(df)} records from {filename}")
        return df.copy()
    
    @classmethod
    def filter_by_region(cls, df: pd.DataFrame, state: str, district: str) -> pd.DataFrame:
        """Filter dataframe by state and district"""
        state_lower = state.lower().strip()
        district_lower = district.lower().strip()
        
        filtered = df[
            (df['state'] == state_lower) &
            (df['district'] == district_lower)
        ]
        
        logger.info(f"Filtered to {len(filtered)} records for {state}/{district}")
        return filtered
    
    @classmethod
    def aggregate_monthly(cls, df: pd.DataFrame, value_columns: List[str]) -> pd.Series:
        """Aggregate data by month"""
        if len(df) == 0:
            return pd.Series(dtype=float)
        
        df_copy = df.copy()
        df_copy['total'] = df_copy[value_columns].sum(axis=1)
        
        monthly = (
            df_copy.set_index('date')
            .resample('M')['total']
            .sum()
            .sort_index()
        )
        
        return monthly
    
    @classmethod
    def forecast_trend_based(cls, series: pd.Series, periods: int = 12) -> List[float]:
        """
        Trend-based forecasting (from existing notebook)
        Uses last 6 months to compute slope and extrapolate
        """
        if len(series) < 6:
            # Not enough data, return zeros
            return [0.0] * periods
        
        # Use last 6 months for trend
        last_6 = series[-6:]
        
        # Calculate slope (linear trend)
        slope = (last_6.iloc[-1] - last_6.iloc[0]) / 5
        
        # Start from last known value
        current = series.iloc[-1]
        
        # Generate forecast
        forecast = []
        for _ in range(periods):
            current = max(0, current + slope)  # Ensure non-negative
            forecast.append(float(current))
        
        return forecast
    
    @classmethod
    def calculate_lsi(cls, enrolment_forecast: List[float], 
                     demographic_forecast: List[float],
                     biometric_forecast: List[float]) -> float:
        """
        Calculate Lifecycle Stress Index (LSI)
        LSI = (Demographic Updates + Biometric Updates) / New Enrolments
        
        Higher LSI = More maintenance-heavy
        Lower LSI = More growth-focused
        """
        total_maintenance = sum(demographic_forecast) + sum(biometric_forecast)
        total_growth = max(sum(enrolment_forecast), 1)  # Avoid division by zero
        
        lsi = total_maintenance / total_growth
        return round(lsi, 2)
    
    @classmethod
    def determine_lifecycle_stage(cls, lsi: float) -> str:
        """Determine lifecycle stage based on LSI"""
        if lsi >= 1.5:
            return "MAINTENANCE_HEAVY"
        elif lsi >= 0.8:
            return "BALANCED"
        else:
            return "GROWTH_FOCUSED"
    
    @classmethod
    def calculate_booth_requirements(cls, total_updates: float) -> Dict:
        """
        Calculate booth requirements
        Assumption: 1 booth can handle 25,000 updates per year
        """
        UPDATES_PER_BOOTH = 25000
        
        required_booths = int(np.ceil(total_updates / UPDATES_PER_BOOTH))
        current_booths = 10  # TODO: Get from infrastructure data
        
        booth_change = required_booths - current_booths
        
        return {
            "current_booths": current_booths,
            "required_booths": required_booths,
            "booth_change": booth_change,
            "action": "INCREASE" if booth_change > 0 else "DECREASE" if booth_change < 0 else "MAINTAIN"
        }
    
    @classmethod
    def calculate_operator_requirements(cls, total_updates: float) -> Dict:
        """
        Calculate operator requirements
        Assumption: 1 operator can handle 10,000 updates per year
        """
        UPDATES_PER_OPERATOR = 10000
        
        required_operators = int(np.ceil(total_updates / UPDATES_PER_OPERATOR))
        current_operators = 20  # TODO: Get from infrastructure data
        
        operator_change = required_operators - current_operators
        
        return {
            "current_operators": current_operators,
            "required_operators": required_operators,
            "operator_change": operator_change,
            "action": "INCREASE" if operator_change > 0 else "DECREASE" if operator_change < 0 else "MAINTAIN"
        }
    
    @classmethod
    def get_region_predictions(cls, state: str, district: str) -> Dict:
        """
        Main function: Get all predictions for a region
        
        Returns:
        - Historical counts
        - Lifecycle indicators
        - LSI and lifecycle stage
        - Forecasted updates
        - Booth and operator requirements
        - Recommendations
        """
        try:
            # Load data
            logger.info(f"Getting predictions for {state}/{district}")
            
            enrolment_df = cls._load_csv_cached("enrolment_master_CLEAN.csv")
            demographic_df = cls._load_csv_cached("demographic_master_CLEAN.csv")
            biometric_df = cls._load_csv_cached("biometric_master_CLEAN.csv")
            
            # Filter by region
            enrolment_region = cls.filter_by_region(enrolment_df, state, district)
            demographic_region = cls.filter_by_region(demographic_df, state, district)
            biometric_region = cls.filter_by_region(biometric_df, state, district)
            
            # Historical counts
            enrolment_count = len(enrolment_region)
            demographic_count = len(demographic_region)
            biometric_count = len(biometric_region)
            
            # Monthly aggregation for forecasting
            enrolment_monthly = cls.aggregate_monthly(
                enrolment_region, 
                ['age_0_5', 'age_5_17', 'age_18_greater']
            )
            demographic_monthly = cls.aggregate_monthly(
                demographic_region,
                ['demo_age_5_17', 'demo_age_17_']
            )
            biometric_monthly = cls.aggregate_monthly(
                biometric_region,
                ['bio_age_5_17', 'bio_age_17_']
            )
            
            # Generate 12-month forecasts
            enrolment_forecast = cls.forecast_trend_based(enrolment_monthly)
            demographic_forecast = cls.forecast_trend_based(demographic_monthly)
            biometric_forecast = cls.forecast_trend_based(biometric_monthly)
            
            # Calculate LSI
            lsi = cls.calculate_lsi(enrolment_forecast, demographic_forecast, biometric_forecast)
            lifecycle_stage = cls.determine_lifecycle_stage(lsi)
            
            # Total forecasted updates
            total_forecasted = sum(enrolment_forecast) + sum(demographic_forecast) + sum(biometric_forecast)
            
            # Calculate requirements
            booth_plan = cls.calculate_booth_requirements(total_forecasted)
            operator_plan = cls.calculate_operator_requirements(total_forecasted)
            
            # Generate recommendation
            if booth_plan['action'] == 'INCREASE' and operator_plan['action'] == 'INCREASE':
                recommendation = f"Increase booths by {booth_plan['booth_change']} and operators by {operator_plan['operator_change']} to meet forecasted demand"
            elif booth_plan['action'] == 'INCREASE':
                recommendation = f"Increase booths by {booth_plan['booth_change']} to handle growing demand"
            elif operator_plan['action'] == 'INCREASE':
                recommendation = f"Increase operators by {operator_plan['operator_change']} to improve service capacity"
            else:
                recommendation = "Current infrastructure is adequate for forecasted demand"
            
            # Calculate indicators
            child_to_adult_pressure = round(
                enrolment_count / max(demographic_count, 1), 2
            ) if demographic_count > 0 else 0.0
            
            demographic_change_rate = round(
                demographic_count / max(biometric_count, 1), 2
            ) if biometric_count > 0 else 0.0
            
            # Confidence score (based on data availability)
            data_points = len(enrolment_monthly) + len(demographic_monthly) + len(biometric_monthly)
            confidence = min(0.95, 0.5 + (data_points / 100))  # More data = higher confidence
            
            return {
                "filters": {
                    "state": state,
                    "district": district
                },
                "counts": {
                    "enrolment_records": int(enrolment_count),
                    "demographic_updates": int(demographic_count),
                    "biometric_updates": int(biometric_count)
                },
                "indicators": {
                    "child_to_adult_transition_pressure": child_to_adult_pressure,
                    "demographic_change_rate": demographic_change_rate
                },
                "lsi": lsi,
                "lifecycle_stage": lifecycle_stage,
                "forecasted_total_updates": int(total_forecasted),
                "forecast_summary": {
                    "enrolment": int(sum(enrolment_forecast)),
                    "demographic_updates": int(sum(demographic_forecast)),
                    "biometric_updates": int(sum(biometric_forecast))
                },
                "booth_plan": booth_plan,
                "operator_plan": operator_plan,
                "recommendation": recommendation,
                "confidence": round(confidence, 2)
            }
            
        except Exception as e:
            logger.error(f"Error getting predictions: {str(e)}")
            raise
    
    @classmethod
    def get_national_summary(cls) -> Dict:
        """Get national-level summary statistics"""
        try:
            enrolment_df = cls._load_csv_cached("enrolment_master_CLEAN.csv")
            demographic_df = cls._load_csv_cached("demographic_master_CLEAN.csv")
            biometric_df = cls._load_csv_cached("biometric_master_CLEAN.csv")
            
            return {
                "total_enrolments": len(enrolment_df),
                "total_demographic_updates": len(demographic_df),
                "total_biometric_updates": len(biometric_df),
                "states_covered": enrolment_df['state'].nunique(),
                "districts_covered": enrolment_df['district'].nunique()
            }
        except Exception as e:
            logger.error(f"Error getting national summary: {str(e)}")
            return {}
