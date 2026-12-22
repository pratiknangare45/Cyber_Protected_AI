from functools import lru_cache
from pathlib import Path

import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification


MODEL_PATH = (
    Path(__file__).resolve().parent.parent
    / "models"
    / "distilbert_spam"
)


@lru_cache(maxsize=1)
def load_email_model():
    """Load the DistilBERT model and tokenizer only once."""

    device = torch.device(
        "cuda" if torch.cuda.is_available() else "cpu"
    )

    tokenizer = AutoTokenizer.from_pretrained(
        MODEL_PATH,
        local_files_only=True
    )

    model = AutoModelForSequenceClassification.from_pretrained(
        MODEL_PATH,
        local_files_only=True
    )

    model.to(device)
    model.eval()

    print("Email detection model loaded!")
    print("Device:", device)

    return tokenizer, model, device



def predict_email(email_text):
    """Predict the email label and confidence score."""

    tokenizer, model, device = load_email_model()

    inputs = tokenizer(
        email_text,
        truncation=True,
        padding="max_length",
        max_length=256,
        return_tensors="pt"
    )

    inputs = {
        key: value.to(device)
        for key, value in inputs.items()
    }

    with torch.inference_mode():
        outputs = model(**inputs)

        probabilities = torch.softmax(
            outputs.logits,
            dim=1
        )

        predicted_class = torch.argmax(
            probabilities,
            dim=1
        ).item()

        confidence = (
            probabilities[0][predicted_class].item() * 100
        )

    label = model.config.id2label[predicted_class]

    spam_index = model.config.label2id["SPAM"]
    ham_index = model.config.label2id["HAM"]

    return {
        "label": label,
        "confidence": round(confidence, 2),
        "spam": round(probabilities[0][spam_index].item() * 100, 2),
        "legitimate": round(probabilities[0][ham_index].item() * 100, 2),
    }
