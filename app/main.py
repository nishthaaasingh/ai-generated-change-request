from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates

from app.services.freshservice import FreshserviceClient
from app.services.bedrock import BedrockClient
from app.prompts.prompt import PROMPT_TEMPLATE
from app.services.change_service import ChangeService

app = FastAPI(
    title="AI Change Request Generator",
    version="1.0.0"
)

templates = Jinja2Templates(directory="templates")

freshservice = FreshserviceClient()
bedrock = BedrockClient()
change_service = ChangeService()


@app.get("/", response_class=HTMLResponse)
def home(request: Request):

    return templates.TemplateResponse(
        "index.html",
        {
            "request": request
        }
    )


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

        response = freshservice.get_ticket(ticket_id)

        ticket = response["ticket"]

        prompt = PROMPT_TEMPLATE.format(
            subject=ticket.get("subject", ""),
            description=ticket.get("description_text", ""),
            priority=ticket.get("priority", ""),
            type=ticket.get("type", "")
        )

        cr = bedrock.generate_change_request(prompt)

        return {
            "ticket_id": ticket_id,
            "subject": ticket.get("subject"),
            "change_request": cr
        }

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


@app.post("/create-change/{ticket_id}")
def create_change(ticket_id: int):

    try:

        return change_service.generate_change(ticket_id)

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )