from pydantic import BaseModel


class ChangeRequest(BaseModel):
    draft_change_request: str
