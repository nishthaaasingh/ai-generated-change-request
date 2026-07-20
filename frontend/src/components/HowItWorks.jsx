import { Box, Typography, Stack, Paper } from "@mui/material";
import FindInPageRoundedIcon from "@mui/icons-material/FindInPageRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import EditNoteRoundedIcon from "@mui/icons-material/EditNoteRounded";
import RocketLaunchRoundedIcon from "@mui/icons-material/RocketLaunchRounded";
import EastRoundedIcon from "@mui/icons-material/EastRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";

const steps = [
  {
    icon: FindInPageRoundedIcon,
    title: "Find request",
    desc: "Enter a Freshservice Service Request ID.",
  },
  {
    icon: PsychologyRoundedIcon,
    title: "AI analyzes",
    desc: "Amazon Bedrock reads the request and drafts a Change.",
  },
  {
    icon: EditNoteRoundedIcon,
    title: "Review & customize",
    desc: "Check the draft, then edit anything you'd like.",
  },
  {
    icon: RocketLaunchRoundedIcon,
    title: "Create change",
    desc: "Submit it straight into Freshservice.",
  },
];

export default function HowItWorks() {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 3, sm: 4 },
        borderRadius: 5,
        border: "1px solid #E6E3F5",
        background: "#fff",
      }}
    >
      <Typography sx={{ fontWeight: 700, color: "#1E1B4B", mb: 3, fontSize: 18 }}>
        How it works
      </Typography>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={{ xs: 3, sm: 2 }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        justifyContent="space-between"
      >
        {steps.map((step, i) => {
          const Icon = step.icon;
          return (
            <Stack
              key={step.title}
              direction="row"
              spacing={2}
              alignItems="flex-start"
              sx={{
                flex: 1,
                "&:hover .step-icon": {
                  transform: "scale(1.1)",
                  background: "rgba(109,40,217,.16)",
                },
              }}
            >
              <Box
                className="step-icon"
                sx={{
                  width: 44,
                  height: 44,
                  flexShrink: 0,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(109,40,217,.08)",
                  color: "#6D28D9",
                  transition: "transform .25s ease, background .25s ease",
                }}
              >
                <Icon fontSize="small" />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: 15, color: "#1E1B4B" }}>
                  {i + 1}. {step.title}
                </Typography>
                <Typography sx={{ fontSize: 13.5, color: "#635F80", mt: 0.3 }}>
                  {step.desc}
                </Typography>
              </Box>

              {i < steps.length - 1 && (
                <EastRoundedIcon
                  sx={{ display: { xs: "none", sm: "block" }, color: "#D9D6EE", mt: 1 }}
                />
              )}
            </Stack>
          );
        })}
      </Stack>

      <Stack
        direction="row"
        spacing={39}
        justifyContent="center"
        flexWrap="wrap"
        sx={{ mt: 4, pt: 3, borderTop: "1px solid #EFEDF9" }}
      >
        {[
          { icon: LockRoundedIcon, label: "Encrypted in transit" },
          { icon: VerifiedRoundedIcon, label: "Freshservice-verified" },
          { icon: HistoryRoundedIcon, label: "Every run audit-logged" },
        ].map(({ icon: Icon, label }) => (
          <Stack key={label} direction="row" spacing={0.75} alignItems="center">
            <Icon sx={{ fontSize: 16, color: "#A6A2C2" }} />
            <Typography sx={{ fontSize: 12.5, color: "#8A87A6" }}>{label}</Typography>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}