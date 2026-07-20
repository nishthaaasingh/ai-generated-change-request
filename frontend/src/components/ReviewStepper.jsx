import { Box, Stack, Typography } from "@mui/material";
import { keyframes } from "@emotion/react";

const stepPop = keyframes`
  0% { transform: scale(.85); }
  60% { transform: scale(1.06); }
  100% { transform: scale(1); }
`;

const steps = [
  "Review Request",
  "AI Draft Generated",
  "Customize",
  "Create Change",
];

// step: 1-4, matching the index of the active step above
export default function ReviewStepper({ step }) {
  return (
    <Stack
      direction="row"
      spacing={{ xs: 1, sm: 2 }}
      alignItems="center"
      flexWrap="wrap"
      rowGap={1}
      sx={{ mb: 4 }}
    >
      {steps.map((label, i) => {
        const num = i + 1;
        const state = num < step ? "done" : num === step ? "active" : "todo";

        return (
          <Box key={label} sx={{ display: "flex", alignItems: "center" }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                px: 2,
                py: 0.9,
                borderRadius: 999,
                transition: "background .35s ease",
                animation: state === "active" ? `${stepPop} .4s cubic-bezier(.34,1.56,.64,1) both` : undefined,
                background:
                  state === "active"
                    ? "linear-gradient(135deg,#6D28D9,#4F46E5)"
                    : state === "done"
                    ? "rgba(109,40,217,.08)"
                    : "transparent",
              }}
            >
              <Box
                sx={{
                  width: 20,
                  height: 20,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11.5,
                  fontWeight: 700,
                  transition: "background .35s ease, color .35s ease",
                  background:
                    state === "active"
                      ? "rgba(255,255,255,.25)"
                      : state === "done"
                      ? "#6D28D9"
                      : "#EDEBF7",
                  color:
                    state === "active"
                      ? "#fff"
                      : state === "done"
                      ? "#fff"
                      : "#A6A2C2",
                }}
              >
                {num}
              </Box>
              <Typography
                sx={{
                  fontSize: 13.5,
                  fontWeight: 700,
                  transition: "color .35s ease",
                  color:
                    state === "active"
                      ? "#fff"
                      : state === "done"
                      ? "#6D28D9"
                      : "#A6A2C2",
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </Typography>
            </Box>

            {i < steps.length - 1 && (
              <Box
                sx={{
                  width: { xs: 16, sm: 28 },
                  height: 2,
                  transition: "background .35s ease",
                  background: num < step ? "#6D28D9" : "#E6E3F5",
                  mx: 0.5,
                }}
              />
            )}
          </Box>
        );
      })}
    </Stack>
  );
}