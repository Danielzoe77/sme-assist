import os
import resend
from dotenv import load_dotenv

load_dotenv()

resend.api_key = os.getenv("RESEND_API_KEY")


def send_verification_email(email: str, code: str):
    if not resend.api_key:
        raise ValueError("RESEND_API_KEY is missing from the .env file")

    params = {
        "from": "SME Assist <unenvied-emphatic-satisfied.ngrok-free.dev>",
        "to": [email],
        "subject": "Verify your SME Assist account",
        "html": f"""
            <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h2>Welcome to SME Assist</h2>
                <p>Use the verification code below to activate your account:</p>
                <h1 style="letter-spacing: 6px;">{code}</h1>
                <p>This code should expire after 10 minutes.</p>
                <p>If you did not create this account, ignore this email.</p>
            </div>
        """,
        "text": f"Your SME Assist verification code is {code}. It expires after 10 minutes."
    }

    return resend.Emails.send(params)