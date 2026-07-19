from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import re
from typing import List, Dict

app = FastAPI(title="AI Phishing Threat Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class EmailPayload(BaseModel):
    id: str
    sender_name: str
    sender_email: str
    subject: str
    body: str

# Naive Heuristics for the demo
def analyze_email(email: EmailPayload) -> Dict:
    score = 0
    flags = []
    highlighted_sentences = []
    
    body_lower = email.body.lower()
    sentences = email.body.split('.')
    
    # 1. Urgency / Fear Tactics
    urgency_keywords = ["immediate action required", "account suspended", "urgent", "24 hours", "verify your identity"]
    for keyword in urgency_keywords:
        if keyword in body_lower:
            score += 30
            flags.append(f"Urgency/Fear tactic detected ('{keyword}')")
            for sentence in sentences:
                if keyword in sentence.lower() and sentence.strip() not in highlighted_sentences:
                    highlighted_sentences.append(sentence.strip() + ".")
                    
    # 2. Suspicious Links / Call to Action
    if "click here" in body_lower or "login here" in body_lower or "http://" in body_lower:
        score += 40
        flags.append("Suspicious Call-To-Action or unsecure HTTP link")
        for sentence in sentences:
            if ("click here" in sentence.lower() or "login here" in sentence.lower()) and sentence.strip() not in highlighted_sentences:
                highlighted_sentences.append(sentence.strip() + ".")

    # 3. Sender Spoofing (Logical mismatch)
    # E.g., Name is "IT Support" but email is "xyz@gmail.com"
    if ("it support" in email.sender_name.lower() or "ceo" in email.sender_name.lower()) and "gmail.com" in email.sender_email.lower():
         score += 50
         flags.append("Sender Identity Spoofing (Corporate name with public email domain)")
         
    # Cap score at 100
    score = min(score, 100)
    
    return {
        "email_id": email.id,
        "probability_score": score,
        "is_phishing": score > 60,
        "flags": flags,
        "highlighted_sentences": highlighted_sentences
    }

# Store history to serve to the dashboard
email_history = []

@app.post("/api/v1/scan")
def scan_email(email: EmailPayload):
    analysis = analyze_email(email)
    
    record = {
        "raw_email": email.dict(),
        "analysis": analysis
    }
    
    email_history.insert(0, record)
    if len(email_history) > 50:
        email_history.pop()
        
    return analysis

@app.get("/api/v1/history")
def get_history():
    return email_history

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
