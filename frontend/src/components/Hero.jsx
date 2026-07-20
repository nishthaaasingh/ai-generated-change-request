import { Box, Typography, Chip, Grid } from "@mui/material";
import { keyframes } from "@emotion/react";
import MemoryRoundedIcon from "@mui/icons-material/MemoryRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import EditNoteRoundedIcon from "@mui/icons-material/EditNoteRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";

const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-7px); }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.04); }
`;

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
`;

function FloatingCard({ icon, title, subtitle, sx, delay = 0 }) {
  const Icon = icon;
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
        background: "#fff",
        border: "1px solid #E6E3F5",
        boxShadow: "0 14px 30px rgba(30,27,75,.08)",
        minWidth: 160,
        animation: `${float} 4.5s ease-in-out infinite`,
        animationDelay: `${delay}s`,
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
          background: "rgba(109,40,217,.1)",
          color: "#6D28D9",
        }}
      >
        <Icon sx={{ fontSize: 17 }} />
      </Box>
      <Box>
        <Typography sx={{ fontSize: 11.5, color: "#8A87A6", lineHeight: 1.2 }}>
          {title}
        </Typography>
        <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#1E1B4B" }}>
          {subtitle}
        </Typography>
      </Box>
    </Box>
  );
}

export default function Hero() {
  return (
    <Box sx={{ position: "relative", mb: 5 }}>
      <Chip
        icon={<MemoryRoundedIcon sx={{ color: "#6D28D9 !important" }} />}
        label={
          <Box component="span">
            Powered by{" "}
            <Box component="span" sx={{ fontWeight: 800 }}>
              Amazon Bedrock
            </Box>
          </Box>
        }
        sx={{
          position: "absolute",
          right: 0,
          top: 0,
          display: { xs: "none", md: "flex" },
          background: "#fff",
          border: "1px solid #E6E3F5",
          py: 2.4,
          px: 1,
          boxShadow: "0 8px 20px rgba(30,27,75,.06)",
        }}
      />

      <Grid container spacing={4} alignItems="center">
        <Grid size={{ xs: 12, md: 7 }} sx={{ animation: `${fadeUp} .5s ease both` }}>
          <Chip
            icon={<AutoAwesomeRoundedIcon sx={{ color: "#6D28D9 !important" }} />}
            label="AI-Powered"
            sx={{
              mb: 2.5,
              background: "rgba(109,40,217,.08)",
              color: "#6D28D9",
              fontWeight: 700,
            }}
          />

          <Typography
            variant="h2"
            sx={{
              fontWeight: 800,
              fontSize: { xs: 34, sm: 44 },
              letterSpacing: "-0.5px",
              color: "#1E1B4B",
              lineHeight: 1.15,
            }}
          >
            Let{" "}
            <Box
              component="span"
              sx={{
                background: "linear-gradient(135deg,#6D28D9,#4F46E5)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
                color: "transparent",
                display: "inline-block",
              }}
            >
              AI
            </Box>{" "}
            Build Your Change
          </Typography>

          <Typography sx={{ color: "#635F80", mt: 2, fontSize: 17, maxWidth: 460 }}>
            Turn a Freshservice service request into a production-ready
            Change Request in seconds.
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Box
            sx={{
              position: "relative",
              width: "100%",
              height: { xs: 220, md: 280 },
              display: { xs: "none", sm: "block" },
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%,-50%)",
              }}
            >
              <Box
                sx={{
                  width: 120,
                  height: 120,
                  borderRadius: 4,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "linear-gradient(135deg,#6D28D9,#4F46E5)",
                  boxShadow: "0 24px 50px rgba(79,70,229,.35)",
                  animation: `${pulse} 3s ease-in-out infinite`,
                }}
              >
                <Typography sx={{ color: "#fff", fontWeight: 800, fontSize: 32 }}>
                  AI
                </Typography>
              </Box>
            </Box>

            <FloatingCard
              icon={DescriptionRoundedIcon}
              title="Service Request"
              subtitle="e.g. SR-XXXXXX"
              sx={{ top: 8, left: 0 }}
              delay={0}
            />
            <FloatingCard
              icon={PsychologyRoundedIcon}
              title="AI Analysis"
              subtitle="Scanning details..."
              sx={{ top: 30, right: 0 }}
              delay={0.6}
            />
            <FloatingCard
              icon={EditNoteRoundedIcon}
              title="Change Draft"
              subtitle="Generating..."
              sx={{ bottom: 20, right: 10 }}
              delay={1.2}
            />
            <FloatingCard
              icon={CheckCircleRoundedIcon}
              title="Status"
              subtitle="Ready for review"
              sx={{ bottom: 0, left: 10 }}
              delay={1.8}
            />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}