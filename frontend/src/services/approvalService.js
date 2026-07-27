import axios from "axios";

const API = "http://127.0.0.1:8000";

function authHeader() {
  return {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  };
}

export async function getCabs() {
  const response = await axios.get(
    `${API}/cabs`,
    authHeader()
  );

  return response.data;
}

export async function getCabMembers(cabId) {
  const response = await axios.get(
    `${API}/cabs/${cabId}/members`,
    authHeader()
  );

  return response.data;
}

export async function requestApproval(
  changeId,
  name,
  approverIds
) {
  const response = await axios.post(
    `${API}/changes/${changeId}/approval`,
    {
      name,
      approver_ids: approverIds,
    },
    authHeader()
  );

  return response.data;
}