import {
  Box,
  Button,
  Card,
  Chip,
  Container,
  Grid,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import SearchIcon from "@mui/icons-material/Search";
import SettingsIcon from "@mui/icons-material/Settings";

function App() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "#F8FAFC",
        py: 5,
      }}
    >
      <Container maxWidth="lg">
        <Paper
          elevation={0}
          sx={{
            borderRadius: 5,
            p: 5,
            background: "#fff",
            boxShadow: "0 15px 40px rgba(139,92,246,.08)",
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: "#7C3AED",
              mb: 4,
            }}
          >
            🤖 AI Change Request Generator
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={9}>
              <TextField
                fullWidth
                label="Service Request ID"
                placeholder="1481560"
              />
            </Grid>

            <Grid item xs={3}>
              <Button
                fullWidth
                startIcon={<SearchIcon />}
                sx={{
                  height: "56px",
                  borderRadius: 3,
                  background: "#8B5CF6",
                  color: "white",
                  "&:hover": {
                    background: "#7C3AED",
                  },
                }}
              >
                Fetch Ticket
              </Button>
            </Grid>
          </Grid>

          <Card
            sx={{
              mt: 5,
              p: 3,
              borderRadius: 4,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                mb: 2,
                color: "#7C3AED",
              }}
            >
              📄 Service Request Details
            </Typography>

            <TextField
              fullWidth
              label="Subject"
              value="CrashLoopBackOff on Production Pods"
              sx={{ mb: 3 }}
            />

            <Grid container spacing={2}>
              <Grid item xs={4}>
                <TextField
                  select
                  fullWidth
                  label="Priority"
                  defaultValue="Low"
                >
                  <MenuItem value="Low">Low</MenuItem>
                  <MenuItem value="Medium">Medium</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={4}>
                <TextField
                  fullWidth
                  label="Group"
                  value="MSP L1 Tata Play"
                />
              </Grid>

              <Grid item xs={4}>
                <TextField
                  fullWidth
                  label="Agent"
                  value="Nishtha Singh"
                />
              </Grid>
            </Grid>
          </Card>

          <Card
            sx={{
              mt: 4,
              p: 3,
              borderRadius: 4,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                mb: 2,
                color: "#7C3AED",
              }}
            >
              <SettingsIcon /> Change Configuration
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={3}>
                <TextField
                  select
                  fullWidth
                  label="Impact"
                  defaultValue="Low"
                >
                  <MenuItem value="Low">Low</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={3}>
                <TextField
                  select
                  fullWidth
                  label="Risk"
                  defaultValue="Low"
                >
                  <MenuItem value="Low">Low</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={3}>
                <TextField
                  select
                  fullWidth
                  label="Environment"
                  defaultValue="PROD"
                >
                  <MenuItem value="PROD">PROD</MenuItem>
                  <MenuItem value="UAT">UAT</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={3}>
                <TextField
                  fullWidth
                  label="MSF Service"
                  value="Security Group"
                />
              </Grid>

              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="datetime-local"
                  label="Planned Start"
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>

              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="datetime-local"
                  label="Planned End"
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>
            </Grid>
          </Card>

          <Card
            sx={{
              mt: 4,
              p: 3,
              borderRadius: 4,
            }}
          >
            <Chip
              icon={<AutoAwesomeIcon />}
              label="AI Generated Draft"
              sx={{
                mb: 2,
                background: "#F3E8FF",
                color: "#7C3AED",
                fontWeight: 600,
              }}
            />

            <TextField
              multiline
              rows={18}
              fullWidth
              placeholder="AI generated description..."
            />

            <Box
              sx={{
                mt: 3,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <Button
                variant="outlined"
                sx={{
                  borderRadius: 3,
                  borderColor: "#8B5CF6",
                  color: "#8B5CF6",
                }}
              >
                🔄 Regenerate
              </Button>

              <Button
                startIcon={<RocketLaunchIcon />}
                sx={{
                  px: 4,
                  borderRadius: 3,
                  background: "#8B5CF6",
                  color: "white",
                  "&:hover": {
                    background: "#7C3AED",
                  },
                }}
              >
                Create Change Request
              </Button>
            </Box>
          </Card>
        </Paper>
      </Container>
    </Box>
  );
}

export default App;