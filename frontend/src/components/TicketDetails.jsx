import {
  Card,
  Grid,
  TextField,
  Typography,
  Button,
  Chip,
  Divider,
  Box,
  Stack,
} from "@mui/material";

import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import PriorityHighRoundedIcon from "@mui/icons-material/PriorityHighRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import CloudDoneRoundedIcon from "@mui/icons-material/CloudDoneRounded";

import { PRIORITY_MAP, IMPACT_MAP, labelFor } from "../utils/risk";

function SourceTag() {
  return (
    <Chip
      size="small"
      icon={<CloudDoneRoundedIcon sx={{ fontSize: 13 }} />}
      label="From Freshservice"
      sx={{
        background: "#FAFAFF",
        border: "1px solid #E6E3F5",
        color: "#8A87A6",
        fontSize: 11,
        height: 22,
      }}
    />
  );
}

function TicketDetails({ ticket, onGenerate, generating }) {
  if (!ticket) return null;

  return (
    <Card
      elevation={0}
      sx={{ p: { xs: 3, sm: 4 }, borderRadius: 5, border: "1px solid #E6E3F5" }}
    >
      <Stack
        direction="row"
        alignItems="center"
        flexWrap="wrap"
        sx={{ mb: 3}}
      >
        <Box sx= {{ flex: 1 }}>
          <Typography variant="h6" sx={{ color: "#1E1B4B" }}>
            Service Request Details
          </Typography>
          <Typography sx={{ color: "#635F80", fontSize: 14.5, mt: 0.5 }}>
            Verify the details below before generating the Change Request.
          </Typography>
        </Box>

        <Chip
          label={ticket.type || "Service Request"}
          sx={{
            background: "linear-gradient(135deg,#6D28D9,#4F46E5)",
            color: "#fff",
          }}
        />
      </Stack>

      <Divider sx={{ mb: 3, borderColor: "#EFEDF9" }} />

      <Box sx={{ mb: 3 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 0.75 }}
        >
          <Typography sx={{ fontSize: 13, color: "#635F80", fontWeight: 600 }}>
            Subject
          </Typography>
          <SourceTag />
        </Stack>
        <TextField
          fullWidth
          value={ticket.subject || ""}
          InputProps={{
            readOnly: true,
            startAdornment: (
              <DescriptionRoundedIcon sx={{ mr: 1, color: "#A6A2C2" }} />
            ),
          }}
        />
      </Box>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            fullWidth
            label="Priority"
            value={labelFor(ticket.priority, PRIORITY_MAP)}
            InputProps={{
              readOnly: true,
              startAdornment: (
                <PriorityHighRoundedIcon sx={{ mr: 1, color: "#A6A2C2" }} />
              ),
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            fullWidth
            label="Impact"
            value={labelFor(ticket.impact, IMPACT_MAP)}
            InputProps={{
              readOnly: true,
              startAdornment: (
                <GroupRoundedIcon sx={{ mr: 1, color: "#A6A2C2" }} />
              ),
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            fullWidth
            label="Type"
            value={ticket.type || ""}
            InputProps={{
              readOnly: true,
              startAdornment: (
                <CategoryRoundedIcon sx={{ mr: 1, color: "#A6A2C2" }} />
              ),
            }}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            multiline
            rows={7}
            label="Description"
            value={ticket.description_text || ""}
            InputProps={{ readOnly: true }}
          />
        </Grid>
      </Grid>

      <Button
        fullWidth
        variant="contained"
        size="large"
        startIcon={<AutoAwesomeRoundedIcon />}
        onClick={onGenerate}
        disabled={generating}
        sx={{
          mt: 4,
          py: 1.6,
          fontSize: 16,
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
        {generating ? "Generating AI draft..." : "Generate AI draft"}
      </Button>
    </Card>
  );
}

export default TicketDetails;
