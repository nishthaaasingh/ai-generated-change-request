import { useState } from "react";
import api from "./api/api";
import CartoonTV from "./components/CartoonTV";

import {
  Box,
  Container,
  Paper,
  Typography,
  Alert,
  Fade,
} from "@mui/material";

import TicketForm from "./components/TicketForm";
import TicketDetails from "./components/TicketDetails";
import AIPreview from "./components/AIPreview";

function App() {
  const [ticketId, setTicketId] = useState("");
  const [ticket, setTicket] = useState(null);
  const [preview, setPreview] = useState(null);

  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [error, setError] = useState("");

  const fetchTicket = async () => {
    if (!ticketId) {
      setError("Please enter a Ticket ID.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setPreview(null);

      const response = await api.get(`/ticket/${ticketId}`);

      setTicket(response.data.ticket);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to fetch ticket."
      );
    } finally {
      setLoading(false);
    }
  };

  const generatePreview = async () => {
    try {
      setGenerating(true);
      setError("");

      const response = await api.post(
        `/generate-preview/${ticketId}`
      );

      setPreview(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to generate preview."
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",

        background:
          "linear-gradient(135deg,#FFF0F8 0%,#F5F3FF 40%,#FDF2F8 100%)",

        position: "relative",

        overflow: "hidden",

        py: 8,
      }}
    >
      {/* Decorative Blobs */}

      <Box
        sx={{
          position: "absolute",
          width: 420,
          height: 420,
          borderRadius: "50%",
          background:
            "radial-gradient(circle,#F472B6 0%,transparent 70%)",
          opacity: .18,
          top: -140,
          right: -120,
          filter: "blur(45px)",
        }}
      />

      <Box
        sx={{
          position: "absolute",
          width: 350,
          height: 350,
          borderRadius: "50%",
          background:
            "radial-gradient(circle,#A855F7 0%,transparent 70%)",
          opacity: .18,
          bottom: -120,
          left: -80,
          filter: "blur(45px)",
        }}
      />

      {/* Watermark */}

      <Typography
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%,-50%) rotate(-25deg)",

          fontSize: "180px",

          fontWeight: 900,

          color: "rgba(124,58,237,.03)",

          pointerEvents: "none",

          userSelect: "none",
        }}
      >
        AI
      </Typography>

      <Container maxWidth="lg">
        <Fade in timeout={800}>
          <Paper
          elevation={0}
          sx={{
            p: 5,
            borderRadius: 8,
            backdropFilter: "blur(25px)",
            background: "rgba(255,255,255,.78)",
            border: "1px solid rgba(255,255,255,.45)",
            boxShadow: "0 30px 80px rgba(168,85,247,.18)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Top Glow */}

          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: 6,
              background:
                "linear-gradient(90deg,#EC4899,#A855F7,#6366F1)",
            }}
          />

          {/* Cartoon TV */}

          <CartoonTV>
            <TicketForm
              ticketId={ticketId}
              setTicketId={setTicketId}
              onFetch={fetchTicket}
              loading={loading}
            />
          </CartoonTV>

          {/* Error */}

          {error && (
            <Alert
              severity="error"
              sx={{
                mt: 4,
                mb: 4,
                borderRadius: 3,
              }}
            >
              {error}
            </Alert>
          )}

          {/* Ticket Details */}

          <TicketDetails
            ticket={ticket}
            onGenerate={generatePreview}
            generating={generating}
          />

          {/* AI Preview */}

          {preview && (
            <Fade in timeout={700}>
              <Box>
                <AIPreview
                  preview={preview}
                  ticketId={ticketId}
                />
              </Box>
            </Fade>
          )}
        </Paper>
        </Fade>
      </Container>
    </Box>
  );
}

export default App;