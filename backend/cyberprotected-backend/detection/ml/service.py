
import pickle
from pathlib import Path
from functools import lru_cache

import pandas as pd

from .FEPhishing import extract_features


BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "phiusiil_xgboost_model.pkl"


@lru_cache(maxsize=1)
def load_model():
    """Load the trained model only once."""

    with MODEL_PATH.open("rb") as file:
        saved_data = pickle.load(file)

    return (
        saved_data["model"],
        saved_data["tld_mapping"],
        saved_data["feature_columns"],
    )


def predict_url(url):
    """Extract URL features and predict phishing probability."""

    model, tld_mapping, feature_columns = load_model()

    # Extract all 51 features
    extracted_features = extract_features(url)

    # Convert features into a DataFrame
    features_df = pd.DataFrame([extracted_features])

    # Encode TLD using the mapping saved during training
    features_df["TLD"] = (
        features_df["TLD"]
        .fillna("UNKNOWN")
        .astype(str)
        .map(tld_mapping)
        .fillna(-1)
    )

    # Ensure the exact feature order expected by the model
    features_df = features_df.reindex(columns=feature_columns)

    # Convert feature values to numeric
    features_df = features_df.apply(
        pd.to_numeric,
        errors="coerce"
    )

    # Get probabilities and predicted class
    probabilities = model.predict_proba(features_df)[0]
    prediction = int(model.predict(features_df)[0])

    classes = list(model.classes_)

    # Training labels: 0 = phishing, 1 = legitimate
    phishing_index = classes.index(0)
    legitimate_index = classes.index(1)

    phishing_score = float(probabilities[phishing_index]) * 100
    legitimate_score = float(probabilities[legitimate_index]) * 100

    # Determine verdict
    confidence = max(phishing_score, legitimate_score)

    if confidence < 70:
        verdict = "Suspicious"
    elif prediction == 1:
        verdict = "Safe"
    else:
        verdict = "High Risk"

    return {
        "success": True,
        "verdict": verdict,
        "prediction": prediction,
        "legitimate": round(legitimate_score, 2),
        "phishing": round(phishing_score, 2),
    }

    