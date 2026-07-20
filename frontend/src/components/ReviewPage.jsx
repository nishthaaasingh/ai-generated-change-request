import { useState } from "react";
import { Box, Grid, Alert, Stack, IconButton, Typography } from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";

import ReviewStepper from "./ReviewStepper";
import TicketDetails from "./TicketDetails";
import AIPreview from "./AIPreview";
import ServiceRequestPanel from "./ServiceRequestPanel";

export default function ReviewPage({
  ticket,
  ticketId,
  preview,
  error,
  onGenerate,
  generating,
  onCreateAnother,
  onBack,
}) {
  const [created, setCreated] = useState(false);

  const step = !preview ? 1 : created ? 4 : 3;

  return (
    <Box>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
        <IconButton onClick={onBack} size="small" sx={{ color: "#635F80" }}>
          <ArrowBackRoundedIcon fontSize="small" />
        </IconButton>
        <Typography sx={{ fontSize: 13.5, color: "#635F80" }}>
          Back to Home
        </Typography>
      </Stack>

      <ReviewStepper step={step} />

      {error && (
        <Alert severity="error" sx={{ borderRadius: 3, mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* sidebar | service request detail (center) | service request panel (right) */}
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, sm: 7, lg: 8 }}>
          {!preview && (
            <TicketDetails
              ticket={ticket}
              onGenerate={onGenerate}
              generating={generating}
            />
          )}

          {preview && (
            <AIPreview
              preview={preview}
              ticketId={ticketId}
              onCreateAnother={onCreateAnother}
              onCreated={() => setCreated(true)}
            />
          )}
        </Grid>

        <Grid
          size={{ xs: 12, sm: 5, lg: 4 }}
          sx={{
            alignSelf: "flex-start",
            position: { sm: "sticky" },
            top: { sm: 24 },
          }}
        >
          <ServiceRequestPanel ticket={ticket} preview={preview} />
        </Grid>
      </Grid>
    </Box>
  );
}