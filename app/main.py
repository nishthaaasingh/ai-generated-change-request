from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

from app.services.freshservice import FreshserviceClient
from app.services.bedrock import BedrockClient
from app.services.change_service import ChangeService
from app import db
from app import auth


# -----------------------------
# Request Models
# -----------------------------

class LoginRequest(BaseModel):
    username: str
    password: str


class CreateChangeRequest(BaseModel):
    ticket_id: int

    subject: str
    description: str

    reason: str
    impact: str

    rollout_plan: str
    rollback_plan: str

    validation: str

    tested_on_non_prod: str

    planned_start_date: str
    planned_end_date: str

    service: str

    log_id: Optional[int] = None


app = FastAPI(
    title="AI Change Request Generator",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

db.init_db()

freshservice = FreshserviceClient()
bedrock = BedrockClient()
change_service = ChangeService()


@app.get("/")
def root():
    return {
        "message": "AI Change Request Generator is running"
    }


@app.get("/health")
def health():
    return {
        "status": "UP"
    }


@app.post("/auth/login")
def login(request: LoginRequest):
    if not auth.verify_credentials(request.username, request.password):
        raise HTTPException(
            status_code=401,
            detail="Incorrect username or password.",
        )

    token = auth.create_token(request.username)
    return {"token": token}


@app.get("/ticket/{ticket_id}")
def get_ticket(ticket_id: int, user: str = Depends(auth.get_current_user)):
    return freshservice.get_ticket(ticket_id)


@app.get("/logs")
def get_logs(user: str = Depends(auth.get_current_user)):
    return {
        "summary": db.get_summary(),
        "logs": db.list_logs(),
    }


@app.post("/generate-preview/{ticket_id}")
def generate_preview(ticket_id: int, user: str = Depends(auth.get_current_user)):

    try:
        return change_service.generate_preview(ticket_id)

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e),
        )


@app.post("/create-change")
def create_change(request: CreateChangeRequest, user: str = Depends(auth.get_current_user)):

    try:

        sections = {
            "Change Subject": request.subject,
            "Change Description": request.description,
            "Reason for Change": request.reason,
            "Impact": request.impact,
            "Rollout Plan": request.rollout_plan,
            "Rollback Plan": request.rollback_plan,
            "Validation & Testing": request.validation,
            "tested_on_non_prod": request.tested_on_non_prod,
            "planned_start_date": request.planned_start_date,
            "planned_end_date": request.planned_end_date,
            "service": request.service,
        }

        return change_service.create_change(
            request.ticket_id,
            sections,
            log_id=request.log_id,
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e),
        )