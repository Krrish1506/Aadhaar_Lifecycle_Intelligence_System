"""
Anomaly Detection Service for UIDAI Hackathon 2026 (UPDATED)
Uses Isolation Forest to detect fraud and suspicious patterns

UPDATED: Trains directly on 3 processed CSVs (no monthly master needed)
- enrolment_master_CLEAN.csv (1M+ records)
- demographic_master_CLEAN.csv (2M+ records)
- biometric_master_CLEAN.csv (1.8M+ records)

Features:
- District-level anomaly scoring
- Fraud detection (operator manipulation, ghost enrollments)
- Proper ML pipeline (encoding, scaling, validation)
- Model persistence for production use
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import silhouette_score, davies_bouldin_score
from pathlib import Path
import joblib
from typing import Dict, List, Tuple
import logging

logger = logging.getLogger(__name__)


class AnomalyDetectionService:
    """
    Production-grade anomaly detection using Isolation Forest
    Detects suspicious patterns in Aadhaar update rates
    
    UPDATED: Uses 3 processed CSVs directly (no aggregation needed)
    """
    
    BASE_PATH = Path(__file__).resolve().parents[3] / "data" / "processed"
    MODEL_DIR = Path(__file__).resolve().parents[3] / "models" / "anomaly_detection"
    
    # Model artifacts
    MODEL_PATH = MODEL_DIR / "isolation_forest.pkl"
    SCALER_PATH = MODEL_DIR / "scaler.pkl"
    STATE_ENCODER_PATH = MODEL_DIR / "state_encoder.pkl"
    DISTRICT_ENCODER_PATH = MODEL_DIR / "district_encoder.pkl"
    FEATURE_NAMES_PATH = MODEL_DIR / "feature_names.pkl"
    
    # Cache for loaded models (speeds up subsequent requests)
    _model_cache = None
    
    @classmethod
    def _ensure_model_dir(cls):
        """Create model directory if it doesn't exist"""
        cls.MODEL_DIR.mkdir(parents=True, exist_ok=True)
    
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
            
            logger.info(f"Loaded: Enrolment={len(enrol_df):,}, Demo={len(demo_df):,}, Bio={len(bio_df):,}")
            
            return enrol_df, demo_df, bio_df
            
        except FileNotFoundError as e:
            logger.error(f"CSV file not found: {e}")
            raise
    
    @classmethod
    def _engineer_features(cls, enrol_df: pd.DataFrame, demo_df: pd.DataFrame, 
                          bio_df: pd.DataFrame) -> pd.DataFrame:
        """
        Create features for anomaly detection from 3 CSVs
        
        Features per district:
        - enrolment_rate: avg enrollments per month
        - demographic_rate: avg demographic updates per month
        - biometric_rate: avg biometric updates per month
        - update_rate: (demo + bio) / enrolments
        - bio_demo_ratio: bio / demo
        - monthly_variance: std deviation
        - trend_deviation: variance / mean ratio
        - total_activity: sum of all operations
        """
        # Aggregate by state and district
        enrol_stats = enrol_df.groupby(['state', 'district']).agg({
            'age_0_5': ['sum', 'mean', 'std'],
            'age_5_17': ['sum', 'mean', 'std'],
            'age_18_greater': ['sum', 'mean', 'std']
        }).reset_index()
        
        enrol_stats.columns = ['state', 'district',
                               'age_0_5_sum', 'age_0_5_mean', 'age_0_5_std',
                               'age_5_17_sum', 'age_5_17_mean', 'age_5_17_std',
                               'age_18_sum', 'age_18_mean', 'age_18_std']
        
        enrol_stats['total_enrolments'] = (
            enrol_stats['age_0_5_sum'] + 
            enrol_stats['age_5_17_sum'] + 
            enrol_stats['age_18_sum']
        )
        enrol_stats['enrol_variance'] = (
            enrol_stats['age_0_5_std'] + 
            enrol_stats['age_5_17_std'] + 
            enrol_stats['age_18_std']
        )
        
        # Demographic stats
        demo_stats = demo_df.groupby(['state', 'district']).agg({
            'demo_age_5_17': ['sum', 'mean', 'std'],
            'demo_age_17_': ['sum', 'mean', 'std']
        }).reset_index()
        
        demo_stats.columns = ['state', 'district',
                              'demo_5_17_sum', 'demo_5_17_mean', 'demo_5_17_std',
                              'demo_17_sum', 'demo_17_mean', 'demo_17_std']
        
        demo_stats['total_demographic'] = (
            demo_stats['demo_5_17_sum'] + 
            demo_stats['demo_17_sum']
        )
        demo_stats['demo_variance'] = (
            demo_stats['demo_5_17_std'] + 
            demo_stats['demo_17_std']
        )
        
        # Biometric stats
        bio_stats = bio_df.groupby(['state', 'district']).agg({
            'bio_age_5_17': ['sum', 'mean', 'std'],
            'bio_age_17_': ['sum', 'mean', 'std']
        }).reset_index()
        
        bio_stats.columns = ['state', 'district',
                             'bio_5_17_sum', 'bio_5_17_mean', 'bio_5_17_std',
                             'bio_17_sum', 'bio_17_mean', 'bio_17_std']
        
        bio_stats['total_biometric'] = (
            bio_stats['bio_5_17_sum'] + 
            bio_stats['bio_17_sum']
        )
        bio_stats['bio_variance'] = (
            bio_stats['bio_5_17_std'] + 
            bio_stats['bio_17_std']
        )
        
        # Merge all stats
        features = enrol_stats[['state', 'district', 'total_enrolments', 'enrol_variance']].merge(
            demo_stats[['state', 'district', 'total_demographic', 'demo_variance']],
            on=['state', 'district'],
            how='outer'
        ).merge(
            bio_stats[['state', 'district', 'total_biometric', 'bio_variance']],
            on=['state', 'district'],
            how='outer'
        )
        
        features = features.fillna(0)
        
        # Calculate derived features
        features['update_rate'] = (
            (features['total_demographic'] + features['total_biometric']) / 
            features['total_enrolments'].replace(0, 1)
        )
        
        features['bio_demo_ratio'] = (
            features['total_biometric'] / 
            features['total_demographic'].replace(0, 1)
        )
        
        features['enrolment_rate'] = features['total_enrolments'] / 1000  # Normalize
        
        features['monthly_variance'] = (
            features['enrol_variance'] + 
            features['demo_variance'] + 
            features['bio_variance']
        )
        
        features['trend_deviation'] = (
            features['monthly_variance'] / 
            features['total_enrolments'].replace(0, 1)
        )
        
        features['total_activity'] = (
            features['total_enrolments'] + 
            features['total_demographic'] + 
            features['total_biometric']
        )
        
        # Replace inf and nan
        features = features.replace([np.inf, -np.inf], 0)
        features = features.fillna(0)
        
        return features
    
    @classmethod
    def train_model(cls, contamination: float = 0.05) -> Tuple[IsolationForest, StandardScaler]:
        """
        Train Isolation Forest model on 3 processed CSVs
        
        Args:
            contamination: Expected proportion of anomalies (default 5%)
        
        Returns:
            Trained model and scaler
        """
        logger.info("Training anomaly detection model on 3 processed CSVs...")
        cls._ensure_model_dir()
        
        # Load data
        enrol_df, demo_df, bio_df = cls._load_data()
        
        # Engineer features
        features_df = cls._engineer_features(enrol_df, demo_df, bio_df)
        
        logger.info(f"Training on {len(features_df)} districts")
        
        # Encode categorical variables
        le_state = LabelEncoder()
        le_district = LabelEncoder()
        
        features_df['state_encoded'] = le_state.fit_transform(features_df['state'])
        features_df['district_encoded'] = le_district.fit_transform(features_df['district'])
        
        # Select features for model
        feature_cols = [
            'state_encoded', 'district_encoded',
            'update_rate', 'bio_demo_ratio', 'enrolment_rate',
            'monthly_variance', 'trend_deviation', 'total_activity'
        ]
        
        X = features_df[feature_cols]
        
        # Scale features
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        
        # Train Isolation Forest
        model = IsolationForest(
            contamination=contamination,
            random_state=42,
            n_estimators=100,
            max_samples='auto',
            n_jobs=-1
        )
        
        model.fit(X_scaled)
        
        # Save model artifacts
        joblib.dump(model, cls.MODEL_PATH)
        joblib.dump(scaler, cls.SCALER_PATH)
        joblib.dump(le_state, cls.STATE_ENCODER_PATH)
        joblib.dump(le_district, cls.DISTRICT_ENCODER_PATH)
        joblib.dump(feature_cols, cls.FEATURE_NAMES_PATH)
        
        logger.info(f"✅ Model saved to {cls.MODEL_DIR}")
        
        # Calculate and log statistics
        predictions = model.predict(X_scaled)
        scores = model.score_samples(X_scaled)
        anomaly_count = (predictions == -1).sum()
        
        # Calculate performance metrics
        metrics = cls._calculate_metrics(X_scaled, predictions, scores)
        
        logger.info(f"Detected {anomaly_count} anomalies ({anomaly_count/len(predictions)*100:.1f}%)")
        logger.info(f"\n📊 MODEL PERFORMANCE METRICS:")
        logger.info(f"   Silhouette Score: {metrics['silhouette_score']:.4f} (range: -1 to 1, higher is better)")
        logger.info(f"   Davies-Bouldin Index: {metrics['davies_bouldin_score']:.4f} (lower is better)")
        logger.info(f"   Mean Anomaly Score: {metrics['mean_anomaly_score']:.4f}")
        logger.info(f"   Std Anomaly Score: {metrics['std_anomaly_score']:.4f}")
        logger.info(f"   Anomaly Detection Rate: {metrics['anomaly_rate']:.2%}")
        logger.info(f"   Model Confidence: {metrics['confidence']:.2%}")
        
        return model, scaler
    
    @classmethod
    def _calculate_metrics(cls, X_scaled, predictions, scores) -> Dict:
        """Calculate performance metrics for the model"""
        try:
            # Silhouette Score (closer to 1 is better)
            sil_score = silhouette_score(X_scaled, predictions)
            
            # Davies-Bouldin Index (lower is better)
            db_score = davies_bouldin_score(X_scaled, predictions)
            
            # Anomaly statistics
            anomaly_count = (predictions == -1).sum()
            normal_count = (predictions == 1).sum()
            
            mean_score = float(np.mean(scores))
            std_score = float(np.std(scores))
            anomaly_rate = anomaly_count / len(predictions)
            
            # Confidence: how well separated are anomalies from normal points
            anomaly_scores = scores[predictions == -1]
            normal_scores = scores[predictions == 1]
            
            if len(anomaly_scores) > 0 and len(normal_scores) > 0:
                # Calculate separation quality
                separation = (np.mean(normal_scores) - np.mean(anomaly_scores)) / (std_score + 1e-10)
                confidence = min(1.0, max(0.0, separation / 3.0))  # Normalize to 0-1
            else:
                confidence = 0.5
            
            return {
                'silhouette_score': float(sil_score),
                'davies_bouldin_score': float(db_score),
                'mean_anomaly_score': float(mean_score),
                'std_anomaly_score': float(std_score),
                'anomaly_rate': float(anomaly_rate),
                'anomaly_count': int(anomaly_count),
                'normal_count': int(normal_count),
                'confidence': float(confidence),
                'interpretation': cls._interpret_metrics(sil_score, db_score, confidence)
            }
        except Exception as e:
            logger.error(f"Error calculating metrics: {e}")
            return {
                'silhouette_score': 0.0,
                'davies_bouldin_score': 0.0,
                'confidence': 0.5,
                'error': str(e)
            }
    
    @classmethod
    def _interpret_metrics(cls, sil_score: float, db_score: float, confidence: float) -> str:
        """Interpret model metrics into human-readable format"""
        quality = []
        
        # Silhouette interpretation
        if sil_score > 0.5:
            quality.append("✅ Good cluster separation (Silhouette Score > 0.5)")
        elif sil_score > 0.3:
            quality.append("⚠️ Fair cluster separation (Silhouette Score 0.3-0.5)")
        else:
            quality.append("⚠️ Weak cluster separation (Silhouette Score < 0.3)")
        
        # Davies-Bouldin interpretation
        if db_score < 1.0:
            quality.append("✅ Good cluster compactness (Davies-Bouldin < 1.0)")
        elif db_score < 1.5:
            quality.append("⚠️ Fair cluster compactness (Davies-Bouldin 1.0-1.5)")
        else:
            quality.append("⚠️ Weak cluster compactness (Davies-Bouldin > 1.5)")
        
        # Confidence interpretation
        if confidence > 0.8:
            quality.append("✅ High model confidence (> 80%)")
        elif confidence > 0.6:
            quality.append("⚠️ Moderate model confidence (60-80%)")
        else:
            quality.append("⚠️ Low model confidence (< 60%)")
        
        return " | ".join(quality)
    
    @classmethod
    def _load_model_artifacts(cls):
        """Load trained model and encoders (with caching for performance)"""
        # Return cached model if available
        if cls._model_cache is not None:
            logger.info("Using cached anomaly detection model")
            return cls._model_cache
        
        if not cls.MODEL_PATH.exists():
            logger.warning("Model not found. Training new model...")
            return cls.train_model()
        
        logger.info("Loading anomaly detection model from disk...")
        model = joblib.load(cls.MODEL_PATH)
        scaler = joblib.load(cls.SCALER_PATH)
        le_state = joblib.load(cls.STATE_ENCODER_PATH)
        le_district = joblib.load(cls.DISTRICT_ENCODER_PATH)
        feature_cols = joblib.load(cls.FEATURE_NAMES_PATH)
        
        # Cache the loaded artifacts
        cls._model_cache = (model, scaler, le_state, le_district, feature_cols)
        logger.info("Anomaly detection model cached successfully")
        
        return cls._model_cache
    
    @classmethod
    def detect_anomalies(cls, state: str = None, district: str = None, 
                        min_score: float = 0.5) -> List[Dict]:
        """
        Detect anomalies in Aadhaar data
        
        Args:
            state: Filter by state (optional)
            district: Filter by district (optional)
            min_score: Minimum anomaly score to include (0-1)
        
        Returns:
            List of anomaly dictionaries with scores and recommendations
        """
        try:
            # Load model artifacts
            model, scaler, le_state, le_district, feature_cols = cls._load_model_artifacts()
            
            # Load data
            enrol_df, demo_df, bio_df = cls._load_data()
            
            # Filter by region if specified
            if state:
                enrol_df = enrol_df[enrol_df['state'].str.lower() == state.lower()]
                demo_df = demo_df[demo_df['state'].str.lower() == state.lower()]
                bio_df = bio_df[bio_df['state'].str.lower() == state.lower()]
            
            if district:
                enrol_df = enrol_df[enrol_df['district'].str.lower() == district.lower()]
                demo_df = demo_df[demo_df['district'].str.lower() == district.lower()]
                bio_df = bio_df[bio_df['district'].str.lower() == district.lower()]
            
            if len(enrol_df) == 0 and len(demo_df) == 0 and len(bio_df) == 0:
                return []
            
            # Engineer features
            features_df = cls._engineer_features(enrol_df, demo_df, bio_df)
            
            # Encode (handle unseen labels)
            try:
                features_df['state_encoded'] = le_state.transform(features_df['state'])
                features_df['district_encoded'] = le_district.transform(features_df['district'])
            except ValueError as e:
                logger.warning(f"Unseen label encountered: {e}. Using fallback encoding.")
                # Fallback: use -1 for unseen labels
                features_df['state_encoded'] = features_df['state'].apply(
                    lambda x: le_state.transform([x])[0] if x in le_state.classes_ else -1
                )
                features_df['district_encoded'] = features_df['district'].apply(
                    lambda x: le_district.transform([x])[0] if x in le_district.classes_ else -1
                )
            
            # Prepare features
            X = features_df[feature_cols]
            X_scaled = scaler.transform(X)
            
            # Predict
            predictions = model.predict(X_scaled)
            scores = model.score_samples(X_scaled)
            
            # Normalize scores to 0-1 (higher = more anomalous)
            anomaly_scores = 1 - (scores - scores.min()) / (scores.max() - scores.min() + 1e-10)
            
            # Create results
            results = []
            for idx, row in features_df.iterrows():
                if predictions[idx] == -1 and anomaly_scores[idx] >= min_score:
                    anomaly_dict = {
                        "state": row['state'],
                        "district": row['district'],
                        "anomaly_score": round(float(anomaly_scores[idx]), 3),
                        "status": cls._get_status(anomaly_scores[idx]),
                        "update_rate": round(float(row['update_rate']), 2),
                        "bio_demo_ratio": round(float(row['bio_demo_ratio']), 2),
                        "total_activity": int(row['total_activity']),
                        "total_enrolments": int(row['total_enrolments']),
                        "total_demographic": int(row['total_demographic']),
                        "total_biometric": int(row['total_biometric']),
                        "reason": cls._generate_reason(row, anomaly_scores[idx]),
                        "recommendation": cls._generate_recommendation(row, anomaly_scores[idx])
                    }
                    results.append(anomaly_dict)
            
            # Sort by score (highest first)
            results.sort(key=lambda x: x['anomaly_score'], reverse=True)
            
            logger.info(f"Found {len(results)} anomalies (min_score={min_score})")
            
            return results
            
        except Exception as e:
            logger.error(f"Error detecting anomalies: {str(e)}")
            return []
    
    @classmethod
    def _get_status(cls, score: float) -> str:
        """Determine status based on anomaly score"""
        if score >= 0.9:
            return "CRITICAL"
        elif score >= 0.8:
            return "SUSPICIOUS"
        elif score >= 0.6:
            return "MONITOR"
        else:
            return "NORMAL"
    
    @classmethod
    def _generate_reason(cls, row: pd.Series, score: float) -> str:
        """Generate human-readable reason for anomaly"""
        reasons = []
        
        if row['update_rate'] > 2.5:
            reasons.append(f"Update rate {row['update_rate']:.1f}x higher than enrollment")
        elif row['update_rate'] < 0.3:
            reasons.append(f"Unusually low update rate: {row['update_rate']:.2f}")
        
        if row['bio_demo_ratio'] > 3.0:
            reasons.append(f"Biometric updates {row['bio_demo_ratio']:.1f}x higher than demographic")
        elif row['bio_demo_ratio'] < 0.2:
            reasons.append(f"Very few biometric updates (ratio: {row['bio_demo_ratio']:.2f})")
        
        if row['monthly_variance'] > row['total_enrolments'] * 0.5:
            reasons.append("High variance detected (unstable pattern)")
        
        if row['trend_deviation'] > 5.0:
            reasons.append("Extreme trend deviation")
        
        if not reasons:
            reasons.append("Statistical outlier in multiple dimensions")
        
        return "; ".join(reasons)
    
    @classmethod
    def _generate_recommendation(cls, row: pd.Series, score: float) -> str:
        """Generate action recommendation based on anomaly"""
        if score >= 0.9:
            return "🚨 URGENT: Immediate audit of operator logs and biometric devices. Suspend operations pending investigation."
        elif score >= 0.8:
            return "⚠️ HIGH PRIORITY: Review last 30 days of transactions. Verify operator credentials."
        elif score >= 0.6:
            return "📋 MONITOR: Flag for next quarterly review. Track for pattern changes."
        else:
            return "✅ NORMAL: Continue standard monitoring."
    
    @classmethod
    def get_national_summary(cls) -> Dict:
        """Get national-level anomaly statistics"""
        anomalies = cls.detect_anomalies(min_score=0.5)
        
        if not anomalies:
            return {
                "total_anomalies": 0,
                "critical_count": 0,
                "suspicious_count": 0,
                "monitor_count": 0,
                "top_states": []
            }
        
        # Count by status
        critical = len([a for a in anomalies if a['status'] == 'CRITICAL'])
        suspicious = len([a for a in anomalies if a['status'] == 'SUSPICIOUS'])
        monitor = len([a for a in anomalies if a['status'] == 'MONITOR'])
        
        # Top states with anomalies
        state_counts = {}
        for a in anomalies:
            state_counts[a['state']] = state_counts.get(a['state'], 0) + 1
        
        top_states = sorted(state_counts.items(), key=lambda x: x[1], reverse=True)[:5]
        
        return {
            "total_anomalies": len(anomalies),
            "critical_count": critical,
            "suspicious_count": suspicious,
            "monitor_count": monitor,
            "top_states": [{"state": s, "count": c} for s, c in top_states]
        }
    
    @classmethod
    def get_model_performance(cls) -> Dict:
        """Get model performance metrics and accuracy statistics"""
        try:
            # Load model and data
            model, scaler, le_state, le_district, feature_cols = cls._load_model_artifacts()
            enrol_df, demo_df, bio_df = cls._load_data()
            
            # Engineer features
            features_df = cls._engineer_features(enrol_df, demo_df, bio_df)
            
            # Encode
            features_df['state_encoded'] = le_state.transform(features_df['state'])
            features_df['district_encoded'] = le_district.transform(features_df['district'])
            
            # Prepare features
            X = features_df[feature_cols]
            X_scaled = scaler.transform(X)
            
            # Get predictions and scores
            predictions = model.predict(X_scaled)
            scores = model.score_samples(X_scaled)
            
            # Calculate metrics
            metrics = cls._calculate_metrics(X_scaled, predictions, scores)
            
            # Additional statistics
            normal_count = (predictions == 1).sum()
            anomaly_count = (predictions == -1).sum()
            
            return {
                "model_type": "Isolation Forest",
                "training_data": "3 Processed CSVs (Enrolment, Demographic, Biometric)",
                "total_records": len(features_df),
                "normal_records": int(normal_count),
                "anomaly_records": int(anomaly_count),
                "contamination_rate": f"{(anomaly_count/len(features_df))*100:.2f}%",
                "performance_metrics": {
                    "silhouette_score": metrics.get('silhouette_score', 0),
                    "davies_bouldin_score": metrics.get('davies_bouldin_score', 0),
                    "confidence": metrics.get('confidence', 0),
                    "interpretation": metrics.get('interpretation', '')
                },
                "scoring_distribution": {
                    "mean_anomaly_score": metrics.get('mean_anomaly_score', 0),
                    "std_anomaly_score": metrics.get('std_anomaly_score', 0),
                    "min_score": float(np.min(scores)),
                    "max_score": float(np.max(scores)),
                    "median_score": float(np.median(scores))
                },
                "model_ready": True,
                "status": "✅ Production Ready"
            }
        except Exception as e:
            logger.error(f"Error getting model performance: {e}")
            return {
                "error": str(e),
                "model_ready": False,
                "status": "❌ Error retrieving metrics"
            }

