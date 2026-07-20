import { Box, Typography, Chip, Stack, Paper, Divider, Avatar } from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import HelpRoundedIcon from "@mui/icons-material/HelpRounded";

import { riskLevel } from "../utils/risk";

const nextSteps = [
  {
    title: "Review the AI-generated details",
    desc: "Verify and make any necessary edits.",
  },
  {
    title: "Customize (optional)",
    desc: "Add additional information if required.",
  },
  {
    title: "Create Change Request",
    desc: "Submit for approval and implementation.",
  },
];

export default function ServiceRequestPanel({ ticket, preview }) {
  if (!ticket) return null;

  const risk = riskLevel(ticket);
  const requester = ticket.requester;

  // Tie the summary checklist to the sections that were actually
  // generated for this ticket, rather than generic static copy.
  const sections = preview?.sections || {};
  const summaryItems = [
    { key: "Reason for Change", label: "Reason for change identified" },
    { key: "Rollout Plan", label: "Rollout plan drafted" },
    { key: "Rollback Plan", label: "Rollback plan drafted" },
    { key: "Validation & Testing", label: "Validation steps outlined" },
  ].filter((item) => !!sections[item.key]);

  return (
    <Stack spacing={3}>
      <Paper
        elevation={0}
        sx={{ p: 3, borderRadius: 5, border: "1px solid #E6E3F5" }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
          <Typography variant="h6" sx={{ color: "#1E1B4B", fontSize: 17 }}>
            Service Request
          </Typography>
          <Chip
            size="small"
            label={risk.label}
            sx={{ background: risk.bg, color: risk.fg, fontSize: 11.5 }}
          />
        </Stack>

        <Typography sx={{ fontWeight: 700, color: "#6D28D9", fontSize: 14 }}>
          SR-{ticket.id}
        </Typography>

        <Typography sx={{ fontSize: 14, color: "#635F80", mt: 1, lineHeight: 1.5 }}>
          {ticket.subject}
        </Typography>

        {requester?.name && (
          <>
            <Divider sx={{ my: 2, borderColor: "#EFEDF9" }} />
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Avatar sx={{ width: 30, height: 30, bgcolor: "#6D28D9", fontSize: 13 }}>
                {requester.name[0]}
              </Avatar>
              <Box>
                <Typography sx={{ fontSize: 12.5, color: "#8A87A6" }}>
                  Requested by
                </Typography>
                <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#1E1B4B" }}>
                  {requester.name}
                </Typography>
              </Box>
            </Stack>
          </>
        )}
      </Paper>

      {preview && (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 5, border: "1px solid #E6E3F5" }}>
          <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
            <AutoAwesomeRoundedIcon sx={{ color: "#6D28D9", fontSize: 19 }} />
            <Typography sx={{ fontWeight: 700, color: "#1E1B4B", fontSize: 15 }}>
              AI Summary
            </Typography>
          </Stack>

          <Typography sx={{ fontSize: 13.5, color: "#635F80", lineHeight: 1.6, mb: 2 }}>
            {preview.ai_model || "The configured Bedrock model"} analyzed the
            service request and generated the details below for the Change
            Request.
          </Typography>

          {summaryItems.length > 0 && (
            <Stack spacing={1}>
              {summaryItems.map((item) => (
                <Stack key={item.key} direction="row" spacing={1} alignItems="center">
                  <CheckCircleRoundedIcon sx={{ fontSize: 16, color: "#16A34A" }} />
                  <Typography sx={{ fontSize: 13, color: "#1E1B4B" }}>
                    {item.label}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          )}
        </Paper>
      )}

      <Paper elevation={0} sx={{ p: 3, borderRadius: 5, border: "1px solid #E6E3F5" }}>
        <Typography sx={{ fontWeight: 700, color: "#1E1B4B", fontSize: 15, mb: 2 }}>
          What's next?
        </Typography>

        <Stack spacing={2.5}>
          {nextSteps.map((step, i) => (
            <Stack key={step.title} direction="row" spacing={1.5}>
              <Box
                sx={{
                  width: 24,
                  height: 24,
                  flexShrink: 0,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "linear-gradient(135deg,#6D28D9,#4F46E5)",
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {i + 1}
              </Box>
              <Box>
                <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#1E1B4B" }}>
                  {step.title}
                </Typography>
                <Typography sx={{ fontSize: 12.5, color: "#8A87A6", mt: 0.25 }}>
                  {step.desc}
                </Typography>
              </Box>
            </Stack>
          ))}
        </Stack>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 5,
          background: "rgba(109,40,217,.05)",
          border: "1px solid #E6E3F5",
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="flex-start">
          <HelpRoundedIcon sx={{ color: "#6D28D9", fontSize: 19, mt: 0.2 }} />
          <Box>
            <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#1E1B4B" }}>
              Need help?
            </Typography>
            <Typography sx={{ fontSize: 12.5, color: "#8A87A6", mt: 0.25 }}>
              Check the Logging page to see past runs and generated drafts.
            </Typography>
          </Box>
        </Stack>
      </Paper>
    </Stack>
  );
}