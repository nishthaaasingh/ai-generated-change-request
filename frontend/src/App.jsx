import { useState } from "react";
import api from "./api/api";

import { Box, Container, Fade } from "@mui/material";

import Sidebar from "./components/Sidebar";
import HomePage from "./components/HomePage";
import ReviewPage from "./components/ReviewPage";
import LoggingPage from "./components/LoggingPage";
import Login from "./components/Login";

function App() {
  const [authed, setAuthed] = useState(
    localStorage.getItem("acr_authed") === "true"
  );

  const [page, setPage] = useState("home");

  const [ticketId, setTicketId] = useState("");
  const [ticket, setTicket] = useState(null);
  const [preview, setPreview] = useState(null);

  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [error, setError] = useState("");

  const fetchTicket = async () => {
    if (!ticketId) {
      setError("Please enter a Service Request ID.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setPreview(null);

      const response = await api.get(`/ticket/${ticketId}`);

      setTicket(response.data.ticket);
      setPage("review");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to fetch ticket.");
    } finally {
      setLoading(false);
    }
  };

  const generatePreview = async () => {
    try {
      setGenerating(true);
      setError("");

      const response = await api.post(`/generate-preview/${ticketId}`);

      setPreview(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to generate preview.");
    } finally {
      setGenerating(false);
    }
  };

  const resetFlow = () => {
    setTicket(null);
    setPreview(null);
    setTicketId("");
    setError("");
    setPage("home");
  };

  const logout = () => {
    localStorage.removeItem("acr_authed");
    setAuthed(false);
  };

  if (!authed) {
    return <Login onSuccess={() => setAuthed(true)} />;
  }

  return (
    <Box sx={{ minHeight: "100vh" }}>
      <Sidebar page={page} onNavigate={setPage} onLogout={logout} />

      <Box sx={{ pl: { xs: 0, md: "220px" }, py: { xs: 4, sm: 6 } }}>
        <Container maxWidth="lg">
          <Fade in timeout={400} key={page}>
            <Box>
              {page === "home" && (
                <HomePage
                  ticketId={ticketId}
                  setTicketId={setTicketId}
                  onFetch={fetchTicket}
                  loading={loading}
                />
              )}

              {page === "review" && (
                <ReviewPage
                  ticket={ticket}
                  ticketId={ticketId}
                  preview={preview}
                  error={error}
                  onGenerate={generatePreview}
                  generating={generating}
                  onCreateAnother={resetFlow}
                  onBack={resetFlow}
                />
              )}

              {page === "logging" && <LoggingPage />}
            </Box>
          </Fade>
        </Container>
      </Box>
    </Box>
  );
}

export default App;
