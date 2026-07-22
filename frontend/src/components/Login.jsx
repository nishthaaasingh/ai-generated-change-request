import { useState } from "react";
import { keyframes } from "@emotion/react";
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  Stack,
  Alert,
  InputAdornment,
  Chip,
  CircularProgress,
} from "@mui/material";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import RocketLaunchRoundedIcon from "@mui/icons-material/RocketLaunchRounded";

import api from "../api/api";

const cardIn = keyframes`
  from { opacity: 0; transform: translateY(16px) scale(.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
`;

const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(6px); }
  60% { transform: translateX(-4px); }
  80% { transform: translateX(4px); }
`;

function FloatingCard({ icon: Icon, title, subtitle, sx }) {
  return (
    <Box
      sx={{
        position: "absolute",
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        px: 2,
        py: 1.25,
        borderRadius: 3,
        background: "rgba(255,255,255,.06)",
        border: "1px solid rgba(255,255,255,.12)",
        backdropFilter: "blur(6px)",
        minWidth: 170,
        ...sx,
      }}
    >
      <Box
        sx={{
          width: 30,
          height: 30,
          flexShrink: 0,
          borderRadius: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(255,255,255,.1)",
          color: "#fff",
        }}
      >
        <Icon sx={{ fontSize: 17 }} />
      </Box>
      <Box>
        <Typography sx={{ fontSize: 11.5, color: "rgba(255,255,255,.55)", lineHeight: 1.2 }}>
          {title}
        </Typography>
        <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>
          {subtitle}
        </Typography>
      </Box>
    </Box>
  );
}

export default function Login({ onSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/auth/login", {
        username,
        password,
      });

      localStorage.setItem("acr_token", response.data.token);
      onSuccess();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Incorrect username or password."
      );
      setAttempt((a) => a + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
      }}
    >
      {/* Left branding panel */}
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          flex: { xs: "0 0 auto", md: "0 0 46%" },
          minHeight: { xs: 220, md: "100vh" },
          background: "#161245",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          px: { xs: 4, md: 8 },
          py: { xs: 6, md: 0 },
        }}
      >
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 30% 20%, rgba(109,40,217,.35), transparent 45%), radial-gradient(circle at 80% 80%, rgba(79,70,229,.3), transparent 45%)",
          }}
        />

        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ position: "relative", mb: 4 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg,#6D28D9,#4F46E5)",
              boxShadow: "0 12px 26px rgba(79,70,229,.5)",
            }}
          >
            <BoltRoundedIcon sx={{ color: "#fff" }} />
          </Box>
          <Typography sx={{ color: "#fff", fontWeight: 800, fontSize: 17 }}>
            AI Change Generator
          </Typography>
        </Stack>

        <Chip
          icon={<AutoAwesomeRoundedIcon sx={{ color: "#fff !important" }} />}
          label="AI-Powered"
          sx={{
            position: "relative",
            alignSelf: "flex-start",
            mb: 2.5,
            background: "rgba(255,255,255,.08)",
            color: "#fff",
            fontWeight: 700,
            border: "1px solid rgba(255,255,255,.15)",
          }}
        />

        <Typography
          sx={{
            position: "relative",
            color: "#fff",
            fontWeight: 800,
            fontSize: { xs: 28, md: 36 },
            lineHeight: 1.2,
            maxWidth: 380,
          }}
        >
          Turn Service Requests into Change Requests, automatically.
        </Typography>

        <Typography
          sx={{
            position: "relative",
            color: "rgba(255,255,255,.6)",
            fontSize: 15,
            mt: 2,
            maxWidth: 340,
          }}
        >
          Powered by Amazon Bedrock, wired straight into Freshservice.
        </Typography>

        <Box sx={{ position: "relative", height: 160, mt: { xs: 5, md: 7 }, display: { xs: "none", sm: "block" } }}>
          <FloatingCard
            icon={DescriptionRoundedIcon}
            title="Service Request"
            subtitle="Fetched instantly"
            sx={{ top: 0, left: 0 }}
          />
          <FloatingCard
            icon={PsychologyRoundedIcon}
            title="AI Analysis"
            subtitle="Draft generated"
            sx={{ top: 55, left: 40 }}
          />
          <FloatingCard
            icon={RocketLaunchRoundedIcon}
            title="Change Request"
            subtitle="Created in Freshservice"
            sx={{ top: 110, left: 10 }}
          />
        </Box>
      </Box>

      {/* Right form panel */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#F3F3FC",
          p: 3,
        }}
      >
        <Card
          component="form"
          onSubmit={handleSubmit}
          elevation={0}
          key={attempt}
          sx={{
            width: "100%",
            maxWidth: 380,
            p: { xs: 3, sm: 4.5 },
            borderRadius: 5,
            border: "1px solid #E6E3F5",
            boxShadow: "0 24px 60px rgba(30,27,75,.08)",
            animation: error
              ? `${shake} .4s ease`
              : `${cardIn} .5s cubic-bezier(.34,1.56,.64,1) both`,
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 800, color: "#1E1B4B", mb: 0.75 }}>
            Welcome back
          </Typography>
          <Typography sx={{ fontSize: 14, color: "#635F80", mb: 3.5 }}>
            Sign in to continue to your dashboard.
          </Typography>

          <Stack spacing={2.5}>
            {error && (
              <Alert severity="error" sx={{ borderRadius: 3 }}>
                {error}
              </Alert>
            )}

            <TextField
              fullWidth
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonRoundedIcon sx={{ color: "#A6A2C2" }} />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              type="password"
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockRoundedIcon sx={{ color: "#A6A2C2" }} />
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              fullWidth
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
              sx={{
                py: 1.4,
                color: "#fff",
                background: "linear-gradient(135deg,#6D28D9,#4F46E5)",
                boxShadow: "0 15px 32px rgba(79,70,229,.3)",
                transition: "transform .2s ease, box-shadow .2s ease, background .2s ease",
                "&:hover": {
                  transform: "translateY(-2px)",
                  boxShadow: "0 20px 40px rgba(79,70,229,.4)",
                  background: "linear-gradient(135deg,#5B21B6,#4338CA)",
                },
                "&.Mui-disabled": { color: "#fff", opacity: 0.7 },
              }}
            >
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </Stack>
        </Card>
      </Box>
    </Box>
  );
}