from fastapi import FastAPI, HTTPException

from app.services.freshservice import FreshserviceClient
from app.services.bedrock import BedrockClient
from app.services.change_service import ChangeService


app = FastAPI(
    title="AI Change Request Generator",
    version="1.0.0"
)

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


@app.get("/ticket/{ticket_id}")
def get_ticket(ticket_id: int):
    return freshservice.get_ticket(ticket_id)


@app.post("/generate-cr/{ticket_id}")
def generate_change_request(ticket_id: int):

    try:
        return change_service.generate_change(ticket_id)

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
