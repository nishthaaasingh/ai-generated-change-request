import {
  Card,
  Grid,
  TextField,
  Typography,
  Button,
  Chip,
  Divider,
  Box,
} from "@mui/material";

import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import PriorityHighRoundedIcon from "@mui/icons-material/PriorityHighRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";

function TicketDetails({
  ticket,
  onGenerate,
  generating,
}) {
  if (!ticket) return null;

  return (
    <Card
      elevation={0}
      sx={{
        mt: 4,
        p: 4,

        borderRadius: 6,

        background:
          "linear-gradient(135deg,#FFFFFF,#FDF7FF)",

        border: "1px solid rgba(236,72,153,.12)",

        boxShadow:
          "0 18px 45px rgba(168,85,247,.08)",
      }}
    >
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        mb={3}
      >
        <Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: "#7C3AED",
            }}
          >
            📄 Service Request Details
          </Typography>

          <Typography
            sx={{
              color: "#64748B",
              mt: .5,
            }}
          >
            Verify the details of your Service Request before generating the Change Request.
          </Typography>
        </Box>

        <Chip
          label={ticket.type || "Service Request"}
          sx={{
            background:
              "linear-gradient(135deg,#EC4899,#A855F7)",
            color: "white",
            fontWeight: 700,
            px: 1,
          }}
        />
      </Box>

      <Divider sx={{ mb: 3 }} />

      <TextField
        fullWidth
        label="Subject"
        value={ticket.subject || ""}
        InputProps={{
          readOnly: true,
          startAdornment: (
            <DescriptionRoundedIcon
              sx={{
                mr: 1,
                color: "#EC4899",
              }}
            />
          ),
        }}
        sx={{
          mb: 3,

          "& .MuiOutlinedInput-root": {
            borderRadius: 4,
          },
        }}
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            label="Priority"
            value={ticket.priority || ""}
            InputProps={{
              readOnly: true,
              startAdornment: (
                <PriorityHighRoundedIcon
                  sx={{
                    mr: 1,
                    color: "#F59E0B",
                  }}
                />
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 4,
              },
            }}
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            label="Impact"
            value={ticket.impact || ""}
            InputProps={{
              readOnly: true,
              startAdornment: (
                <GroupRoundedIcon
                  sx={{
                    mr: 1,
                    color: "#7C3AED",
                  }}
                />
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 4,
                
              },
            }}
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            label="Type"
            value={ticket.type || ""}
            InputProps={{
              readOnly: true,
              startAdornment: (
                <PersonRoundedIcon
                  sx={{
                    mr: 1,
                    color: "#06B6D4",
                  }}
                />
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 4,
                width: "calc(100% + 185px)",
            ml: "-5px",
              },
            }}
          />
        </Grid>

        <Grid item xs={12}>
        <TextField
            fullWidth
            multiline
            rows={7}
            label="Description"
            value={ticket.description_text || ""}
            InputProps={{
            readOnly: true,
            }}
            sx={{
            mt: 2,
            width: "calc(100% + 761px)",
            ml: "-5px",

            "& .MuiOutlinedInput-root": {
                borderRadius: 4,
            },
            }}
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

          py: 1.7,

          borderRadius: 5,

          fontWeight: 700,

          fontSize: 16,

          textTransform: "none",

          color: "#fff",

          background:
            "linear-gradient(135deg,#EC4899,#7C3AED)",

          boxShadow:
            "0 15px 35px rgba(168,85,247,.35)",

          transition: ".3s",

          "&:hover": {
            transform: "translateY(-3px)",

            boxShadow:
              "0 22px 45px rgba(168,85,247,.45)",

            background:
              "linear-gradient(135deg,#DB2777,#6D28D9)",
          },
        }}
      >
        {generating
          ? "Generating AI Draft..."
          : "✨ Generate AI Draft"}
      </Button>
    </Card>
  );
}

export default TicketDetails;