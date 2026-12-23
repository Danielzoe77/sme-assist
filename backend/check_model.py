import joblib
from pathlib import Path

model_path = Path(__file__).parent / "sme_financial_distress_model.pkl"

model = joblib.load(model_path)

print("\nMODEL TYPE:")
print(type(model))

print("\nEXPECTED INPUT FEATURES:")

if hasattr(model, "feature_names_in_"):
    for feature in model.feature_names_in_:
        print(feature)
else:
    print("The model does not expose feature_names_in_.")

print("\nEXPECTED NUMBER OF FEATURES:")
print(getattr(model, "n_features_in_", "Not available"))

print("\nMODEL PIPELINE STEPS:")
if hasattr(model, "named_steps"):
    for name, step in model.named_steps.items():
        print(name, ":", type(step))