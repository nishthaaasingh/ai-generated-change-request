import {
  Card,
  Stack,
  TextField,
  Button,
  Typography,
  CircularProgress,
  InputAdornment,
  Box,
} from "@mui/material";

import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ConfirmationNumberRoundedIcon from "@mui/icons-material/ConfirmationNumberRounded";
import LightbulbRoundedIcon from "@mui/icons-material/LightbulbRounded";

function TicketForm({ ticketId, setTicketId, onFetch, loading }) {
  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 3, sm: 4 },
        borderRadius: 5,
        border: "1px solid #E6E3F5",
        background: "#fff",
      }}
    >
      <Stack direction="row" spacing={2} alignItems="flex-start" sx={{ mb: 3 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            flexShrink: 0,
            borderRadius: 3,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg,#6D28D9,#4F46E5)",
          }}
        >
          <SearchRoundedIcon sx={{ color: "#fff" }} fontSize="small" />
        </Box>
        <Box>
          <Typography variant="h6" sx={{ color: "#1E1B4B" }}>
            Find your Service Request
          </Typography>
          <Typography sx={{ color: "#635F80", fontSize: 14.5 }}>
            Paste your Freshservice Service Request ID and let AI build a
            complete Change Request.
          </Typography>
        </Box>
      </Stack>

      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        <TextField
          fullWidth
          placeholder="Enter Service Request ID (e.g., 1493577)"
          value={ticketId}
          onChange={(e) => setTicketId(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <ConfirmationNumberRoundedIcon sx={{ color: "#A6A2C2" }} />
              </InputAdornment>
            ),
          }}
        />

        <Button
          onClick={onFetch}
          disabled={loading}
          startIcon={
            loading ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              <SearchRoundedIcon />
            )
          }
          sx={{
            minWidth: 200,
            py: 1.4,
            fontSize: 15.5,
            color: "#fff",
            background: "linear-gradient(135deg,#6D28D9,#4F46E5)",
            boxShadow: "0 12px 26px rgba(79,70,229,.3)",
            transition: "transform .2s ease, box-shadow .2s ease, background .2s ease",
            "&:hover": {
              transform: "translateY(-2px)",
              boxShadow: "0 16px 32px rgba(79,70,229,.4)",
              background: "linear-gradient(135deg,#5B21B6,#4338CA)",
            },
            "&.Mui-disabled": { color: "#fff", opacity: 0.7 },
          }}
        >
          {loading ? "Fetching..." : "Fetch Request"}
        </Button>
      </Stack>

      <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 2.5 }}>
        <LightbulbRoundedIcon sx={{ fontSize: 17, color: "#C7A8FF" }} />
        <Typography sx={{ fontSize: 13, color: "#8A87A6" }}>
          Not sure where to find it? Check the service request URL or ticket
          details in Freshservice.
        </Typography>
      </Stack>
    </Card>
  );
}

export default TicketForm;
