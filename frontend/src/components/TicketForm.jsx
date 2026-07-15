import {
  Card,
  Stack,
  TextField,
  Button,
  Typography,
  CircularProgress,
  InputAdornment,
} from "@mui/material";

import ConfirmationNumberRoundedIcon from "@mui/icons-material/ConfirmationNumberRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";

function TicketForm({
  ticketId,
  setTicketId,
  onFetch,
  loading,
}) {
  return (
    <Card
      elevation={0}
      sx={{
        mb: 4,
        p: 4,

        borderRadius: 6,

        background:
          "linear-gradient(135deg,#FFFFFF,#FDF4FF)",

        border: "1px solid rgba(236,72,153,.12)",

        boxShadow:
          "0 12px 35px rgba(236,72,153,.08)",
      }}
    >
      <Typography
        variant="h5"
        sx={{
          fontWeight: 700,

          color: "#7C3AED",

          mb: 1,
        }}
      >
        Find your Service Request
      </Typography>

      <Typography
        sx={{
          color: "#64748B",
          mb: 4,
        }}
      >
        Drop your Service Request ID and let AI do the rest.
      </Typography>

      <Stack
        direction={{
          xs: "column",
          md: "row",
        }}
        spacing={2}
      >
        <TextField
          fullWidth
          placeholder="Example: 1493577"
          value={ticketId}
          onChange={(e) =>
            setTicketId(e.target.value)
          }
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <ConfirmationNumberRoundedIcon
                  sx={{
                    color: "#A855F7",
                  }}
                />
              </InputAdornment>
            ),
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: 5,

              background: "#fff",

              fontSize: 17,

              "& fieldset": {
                borderColor: "#E9D5FF",
              },

              "&:hover fieldset": {
                borderColor: "#C084FC",
              },

              "&.Mui-focused fieldset": {
                borderColor: "#EC4899",
                borderWidth: 2,
              },
            },
          }}
        />

        <Button
          onClick={onFetch}
          disabled={loading}
          startIcon={
            loading ? (
              <CircularProgress
                size={18}
                color="inherit"
              />
            ) : (
              <SearchRoundedIcon />
            )
          }
          sx={{
            minWidth: 220,

            borderRadius: 5,

            color: "#fff",

            fontWeight: 700,

            fontSize: 16,

            textTransform: "none",

            background:
              "linear-gradient(135deg,#EC4899,#7C3AED)",

            boxShadow:
              "0 12px 30px rgba(168,85,247,.35)",

            transition: ".3s",

            "&:hover": {
              transform: "translateY(-3px)",

              boxShadow:
                "0 18px 40px rgba(168,85,247,.45)",

              background:
                "linear-gradient(135deg,#DB2777,#6D28D9)",
            },
          }}
        >
          {loading
            ? "Fetching..."
            : "Fetch Ticket"}
        </Button>
      </Stack>
    </Card>
  );
}

export default TicketForm;