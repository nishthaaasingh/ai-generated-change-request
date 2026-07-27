from pydantic import BaseModel


class ApprovalRequest(BaseModel):
    name: str
    approver_ids: list[int]