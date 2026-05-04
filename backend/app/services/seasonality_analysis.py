"""
Seasonality Analysis Service for UIDAI Hackathon 2026
Time series decomposition to identify peak demand months

Features:
- Seasonal decomposition (Trend + Seasonal + Residual)
- Peak month identification (exam seasons, festivals)
- Staff planning recommendations
- Correlation with external events
"""

import pandas as pd
import numpy as np
from statsmodels.tsa.seasonal import seasonal_decompose
from pathlib import Path
from typing import Dict, List, Tuple
import logging
import warnings
warnings.filterwarnings('ignore')

logger = logging.getLogger(__name__)


class SeasonalityAnalysisService:
    """
    Identify seasonal patterns in Aadhaar demand
    Helps optimize staff allocation around peak months
    """
    
    BASE_PATH = Path(__file__).resolve().parents[3] / "data" / "processed"
    
    # External event correlations
    EXAM_MONTHS = [3, 6, 9]  # March, June, September
    FESTIVAL_MONTHS = [10, 11]  # Diwali season
    HARVEST_MONTHS = [4, 10]  # Harvest seasons
    
    @classmethod
    def _load_data(cls) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
        """Load all 3 processed CSVs"""
        try:
            enrol_df = pd.read_csv(cls.BASE_PATH / "enrolment_master_CLEAN.csv")
            demo_df = pd.read_csv(cls.BASE_PATH / "demographic_master_CLEAN.csv")
            bio_df = pd.read_csv(cls.BASE_PATH / "biometric_master_CLEAN.csv")
            
            # Convert dates
            for df in [enrol_df, demo_df, bio_df]:
                df['date'] = pd.to_datetime(df['date'])
                df['state'] = df['state'].astype(str).str.strip().str.title()
                df['district'] = df['district'].astype(str).str.strip().str.title()
            
            return enrol_df, demo_df, bio_df
            
        except FileNotFoundError as e:
            logger.error(f"CSV file not found: {e}")
            raise
    
    @classmethod
    def analyze_seasonality(cls, state: str = None, district: str = None) -> Dict:
        """
        Perform seasonal decomposition and identify peak months
        
        Args:
            state: Filter by state (optional)
            district: Filter by district (optional)
        
        Returns:
            Dictionary with trend, seasonal, residual components and insights
        """
        try:
            # Load data
            enrol_df, demo_df, bio_df = cls._load_data()
            
            # Filter by region
            if state:
                enrol_df = enrol_df[enrol_df['state'].str.lower() == state.lower()]
                demo_df = demo_df[demo_df['state'].str.lower() == state.lower()]
                bio_df = bio_df[bio_df['state'].str.lower() == state.lower()]
            
            if district:
                enrol_df = enrol_df[enrol_df['district'].str.lower() == district.lower()]
                demo_df = demo_df[demo_df['district'].str.lower() == district.lower()]
                bio_df = bio_df[bio_df['district'].str.lower() == district.lower()]
            
            # Aggregate by month
            enrol_monthly = cls._aggregate_monthly(enrol_df, ['age_0_5', 'age_5_17', 'age_18_greater'])
            demo_monthly = cls._aggregate_monthly(demo_df, ['demo_age_5_17', 'demo_age_17_'])
            bio_monthly = cls._aggregate_monthly(bio_df, ['bio_age_5_17', 'bio_age_17_'])
            
            # Combine all updates
            all_updates = demo_monthly + bio_monthly
            all_updates.index = demo_monthly.index
            
            # Perform decomposition if enough data
            if len(all_updates) >= 24:  # Need at least 2 years
                decomposition = seasonal_decompose(
                    all_updates,
                    model='additive',
                    period=12,
                    extrapolate_trend='freq'
                )
                
                trend = decomposition.trend.dropna().tolist()
                seasonal = decomposition.seasonal.dropna().tolist()
                residual = decomposition.resid.dropna().tolist()
                dates = decomposition.trend.dropna().index.strftime('%Y-%m').tolist()
            else:
                # Fallback: simple moving average
                trend = all_updates.rolling(window=3, center=True).mean().dropna().tolist()
                seasonal = [0] * len(trend)
                residual = [0] * len(trend)
                dates = all_updates.index.strftime('%Y-%m').tolist()
            
            # Identify peak months
            monthly_avg = all_updates.groupby(all_updates.index.month).mean()
            peak_months = monthly_avg.nlargest(3).index.tolist()
            low_months = monthly_avg.nsmallest(3).index.tolist()
            
            # Month names
            month_names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                          'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
            
            peak_month_names = [month_names[m-1] for m in peak_months]
            low_month_names = [month_names[m-1] for m in low_months]
            
            # Generate insights
            insights = cls._generate_insights(peak_months, low_months, monthly_avg)
            
            # Staff planning
            staff_plan = cls._generate_staff_plan(monthly_avg)
            
            # External event correlations
            correlations = cls._correlate_external_events(peak_months)
            
            return {
                "filters": {
                    "state": state,
                    "district": district
                },
                "decomposition": {
                    "dates": dates,
                    "trend": [round(float(x), 2) for x in trend],
                    "seasonal": [round(float(x), 2) for x in seasonal],
                    "residual": [round(float(x), 2) for x in residual]
                },
                "peak_analysis": {
                    "peak_months": peak_month_names,
                    "peak_month_numbers": peak_months,
                    "low_months": low_month_names,
                    "low_month_numbers": low_months,
                    "monthly_averages": {month_names[i]: round(float(monthly_avg.iloc[i]), 2) 
                                        for i in range(len(monthly_avg))}
                },
                "insights": insights,
                "staff_planning": staff_plan,
                "external_correlations": correlations,
                "summary": cls._generate_summary(peak_months, monthly_avg)
            }
            
        except Exception as e:
            logger.error(f"Error in seasonality analysis: {str(e)}")
            return {
                "error": str(e),
                "message": "Seasonality analysis failed"
            }
    
    @classmethod
    def _aggregate_monthly(cls, df: pd.DataFrame, value_cols: List[str]) -> pd.Series:
        """Aggregate data by month"""
        if len(df) == 0:
            return pd.Series(dtype=float)
        
        df['month'] = df['date'].dt.to_period('M')
        monthly = df.groupby('month')[value_cols].sum().sum(axis=1)
        monthly.index = monthly.index.to_timestamp()
        return monthly.sort_index()
    
    @classmethod
    def _generate_insights(cls, peak_months: List[int], low_months: List[int], 
                          monthly_avg: pd.Series) -> List[str]:
        """Generate human-readable insights"""
        insights = []
        
        # Peak vs average
        peak_avg = monthly_avg.iloc[[m-1 for m in peak_months]].mean()
        overall_avg = monthly_avg.mean()
        increase = ((peak_avg - overall_avg) / overall_avg) * 100
        
        insights.append(f"Peak months show {increase:.0f}% higher demand than average")
        
        # Exam season correlation
        exam_overlap = len(set(peak_months) & set(cls.EXAM_MONTHS))
        if exam_overlap >= 2:
            insights.append("Strong correlation with exam seasons (March/June/September)")
            insights.append("Likely driven by age verification requirements for school/college exams")
        
        # Festival season
        festival_overlap = len(set(peak_months) & set(cls.FESTIVAL_MONTHS))
        if festival_overlap >= 1:
            insights.append("Diwali/Festival season shows increased activity")
        
        # Low months
        low_avg = monthly_avg.iloc[[m-1 for m in low_months]].mean()
        decrease = ((overall_avg - low_avg) / overall_avg) * 100
        insights.append(f"Low months see {decrease:.0f}% lower demand - opportunity for maintenance")
        
        return insights
    
    @classmethod
    def _generate_staff_plan(cls, monthly_avg: pd.Series) -> Dict:
        """Generate month-by-month staff allocation recommendations"""
        overall_avg = monthly_avg.mean()
        month_names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        
        staff_plan = {}
        for month_num in range(1, 13):
            month_avg = monthly_avg.iloc[month_num - 1]
            ratio = month_avg / overall_avg
            
            if ratio > 1.4:
                staff_plan[month_names[month_num-1]] = {
                    "status": "CRITICAL_DEMAND",
                    "staff_multiplier": 1.5,
                    "booth_multiplier": 1.4,
                    "action": "Deploy 50% extra staff and 40% more booths",
                    "priority": "URGENT"
                }
            elif ratio > 1.2:
                staff_plan[month_names[month_num-1]] = {
                    "status": "HIGH_DEMAND",
                    "staff_multiplier": 1.3,
                    "booth_multiplier": 1.2,
                    "action": "Deploy 30% extra staff and 20% more booths",
                    "priority": "HIGH"
                }
            elif ratio > 1.05:
                staff_plan[month_names[month_num-1]] = {
                    "status": "MODERATE_DEMAND",
                    "staff_multiplier": 1.1,
                    "booth_multiplier": 1.0,
                    "action": "Deploy 10% extra staff",
                    "priority": "MEDIUM"
                }
            elif ratio < 0.8:
                staff_plan[month_names[month_num-1]] = {
                    "status": "LOW_DEMAND",
                    "staff_multiplier": 0.8,
                    "booth_multiplier": 1.0,
                    "action": "Reduce staff by 20%, schedule maintenance",
                    "priority": "LOW"
                }
            else:
                staff_plan[month_names[month_num-1]] = {
                    "status": "NORMAL",
                    "staff_multiplier": 1.0,
                    "booth_multiplier": 1.0,
                    "action": "Maintain current staffing levels",
                    "priority": "NORMAL"
                }
        
        return staff_plan
    
    @classmethod
    def _correlate_external_events(cls, peak_months: List[int]) -> Dict:
        """Correlate peak months with external events"""
        correlations = {}
        
        # Exam seasons
        exam_overlap = set(peak_months) & set(cls.EXAM_MONTHS)
        if exam_overlap:
            correlations["exam_season"] = {
                "correlation": "STRONG" if len(exam_overlap) >= 2 else "MODERATE",
                "months": [cls._month_name(m) for m in exam_overlap],
                "reason": "Mandatory Aadhaar for exam registration drives age verification updates"
            }
        
        # Festivals
        festival_overlap = set(peak_months) & set(cls.FESTIVAL_MONTHS)
        if festival_overlap:
            correlations["festival_season"] = {
                "correlation": "MODERATE",
                "months": [cls._month_name(m) for m in festival_overlap],
                "reason": "Festival season travel and banking activities require updated Aadhaar"
            }
        
        # Harvest
        harvest_overlap = set(peak_months) & set(cls.HARVEST_MONTHS)
        if harvest_overlap:
            correlations["harvest_season"] = {
                "correlation": "WEAK",
                "months": [cls._month_name(m) for m in harvest_overlap],
                "reason": "Agricultural subsidy disbursement requires Aadhaar verification"
            }
        
        return correlations
    
    @classmethod
    def _month_name(cls, month_num: int) -> str:
        """Convert month number to name"""
        month_names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        return month_names[month_num - 1]
    
    @classmethod
    def _generate_summary(cls, peak_months: List[int], monthly_avg: pd.Series) -> Dict:
        """Generate executive summary"""
        peak_avg = monthly_avg.iloc[[m-1 for m in peak_months]].mean()
        overall_avg = monthly_avg.mean()
        
        return {
            "peak_demand_increase": f"{((peak_avg - overall_avg) / overall_avg * 100):.0f}%",
            "recommended_extra_staff": f"{int((peak_avg - overall_avg) / overall_avg * 100 * 5)}",
            "cost_savings_potential": f"₹{int((peak_avg - overall_avg) / 1000 * 50)} Cr",
            "key_action": f"Deploy extra resources during {', '.join([cls._month_name(m) for m in peak_months])}"
        }
