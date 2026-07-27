import { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Stack,
  TextField,
  MenuItem,
  Chip,
  IconButton,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Button,
} from "@mui/material";

import ListAltRoundedIcon from "@mui/icons-material/ListAltRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import HourglassTopRoundedIcon from "@mui/icons-material/HourglassTopRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import DeleteSweepRoundedIcon from "@mui/icons-material/DeleteSweepRounded";

import api from "../api/api";

const statusChip = (status) => {
  if (status === "success")
    return { label: "Success", bg: "#E9FBF0", fg: "#16A34A", icon: CheckCircleRoundedIcon };
  if (status === "failed")
    return { label: "Failed", bg: "#FEE9E9", fg: "#DC2626", icon: CancelRoundedIcon };
  return { label: "In Progress", bg: "#FEF3C7", fg: "#D97706", icon: HourglassTopRoundedIcon };
};

function StatCard({ icon: Icon, label, value, tint }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 5,
        border: "1px solid #E6E3F5",
        flex: 1,
        transition: "transform .25s ease, box-shadow .25s ease",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 16px 32px rgba(30,27,75,.08)",
        },
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Typography sx={{ fontSize: 13, color: "#8A87A6" }}>{label}</Typography>
          <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#1E1B4B", mt: 0.5 }}>
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 3,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: tint.bg,
            color: tint.fg,
          }}
        >
          <Icon fontSize="small" />
        </Box>
      </Stack>
    </Paper>
  );
}

export default function LoggingPage() {
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState({ total: 0, success: 0, failed: 0, in_progress: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [selected, setSelected] = useState(null);
  const [draftOpen, setDraftOpen] = useState(false);

  const [deleting, setDeleting] = useState(false);
  const [confirmDeleteLog, setConfirmDeleteLog] = useState(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/logs");
      setLogs(res.data.logs || []);
      setSummary(res.data.summary || {});
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDeleteLog = async (log) => {
    try {
      setDeleting(true);
      await api.delete(`/logs/${log.id}`);

      setLogs((prev) => prev.filter((l) => l.id !== log.id));
      if (selected?.id === log.id) setSelected(null);

      const res = await api.get("/logs");
      setSummary(res.data.summary || {});
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to delete log.");
    } finally {
      setDeleting(false);
      setConfirmDeleteLog(null);
    }
  };

  const handleDeleteAllLogs = async () => {
    try {
      setDeleting(true);
      await api.delete("/logs");

      setLogs([]);
      setSelected(null);
      setSummary({ total: 0, success: 0, failed: 0, in_progress: 0 });
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to clear logs.");
    } finally {
      setDeleting(false);
      setConfirmDeleteAll(false);
    }
  };

  const filtered = logs.filter((log) => {
    const matchesStatus = status === "all" || log.status === status;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      String(log.ticket_id || "").includes(q) ||
      (log.request_id || "").toLowerCase().includes(q) ||
      (log.subject || "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        flexWrap="wrap"
        rowGap={2}
        sx={{ mb: 4 }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: "#1E1B4B" }}>
            Logging
          </Typography>
          <Typography sx={{ color: "#635F80", fontSize: 14.5, mt: 0.5 }}>
            Every draft generation and Change creation run, logged as it
            actually happened.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5}>
          <Button
            onClick={() => setConfirmDeleteAll(true)}
            disabled={logs.length === 0}
            startIcon={<DeleteSweepRoundedIcon fontSize="small" />}
            sx={{
              border: "1px solid #FEE9E9",
              borderRadius: 3,
              color: "#DC2626",
              textTransform: "none",
              fontWeight: 600,
              "&:hover": { background: "#FFF6F6" },
              "&.Mui-disabled": { color: "#C9C6DC", border: "1px solid #E6E3F5" },
            }}
          >
            Clear all
          </Button>

          <IconButton
            onClick={load}
            sx={{
              border: "1px solid #E6E3F5",
              borderRadius: 3,
              color: "#6D28D9",
            }}
          >
            <RefreshRoundedIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Stack>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={2.5} sx={{ mb: 3 }}>
        <StatCard
          icon={ListAltRoundedIcon}
          label="Total Runs"
          value={summary.total ?? 0}
          tint={{ bg: "rgba(109,40,217,.1)", fg: "#6D28D9" }}
        />
        <StatCard
          icon={CheckCircleRoundedIcon}
          label="Successful"
          value={summary.success ?? 0}
          tint={{ bg: "#E9FBF0", fg: "#16A34A" }}
        />
        <StatCard
          icon={CancelRoundedIcon}
          label="Failed"
          value={summary.failed ?? 0}
          tint={{ bg: "#FEE9E9", fg: "#DC2626" }}
        />
        <StatCard
          icon={HourglassTopRoundedIcon}
          label="In Progress"
          value={summary.in_progress ?? 0}
          tint={{ bg: "#FEF3C7", fg: "#D97706" }}
        />
      </Stack>

      {error && (
        <Paper
          elevation={0}
          sx={{ p: 2, mb: 3, borderRadius: 3, border: "1px solid #FEE9E9", background: "#FFF6F6" }}
        >
          <Typography sx={{ color: "#DC2626", fontSize: 14 }}>{error}</Typography>
        </Paper>
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: selected ? 7 : 12, lg: selected ? 8 : 12 }}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 5, border: "1px solid #E6E3F5" }}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 3 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by Service Request ID, Request ID, or subject"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: <SearchRoundedIcon sx={{ mr: 1, color: "#A6A2C2" }} fontSize="small" />,
                }}
              />
              <TextField
                select
                size="small"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                sx={{ minWidth: 160 }}
              >
                <MenuItem value="all">All statuses</MenuItem>
                <MenuItem value="success">Success</MenuItem>
                <MenuItem value="failed">Failed</MenuItem>
                <MenuItem value="in_progress">In Progress</MenuItem>
              </TextField>
            </Stack>

            {loading ? (
              <Stack alignItems="center" sx={{ py: 6 }}>
                <CircularProgress size={28} sx={{ color: "#6D28D9" }} />
              </Stack>
            ) : filtered.length === 0 ? (
              <Stack alignItems="center" sx={{ py: 6 }}>
                <Typography sx={{ color: "#8A87A6", fontSize: 14 }}>
                  {logs.length === 0
                    ? "No runs logged yet — generate a draft to see it here."
                    : "No runs match your filters."}
                </Typography>
              </Stack>
            ) : (
              <Box sx={{ overflowX: "auto" }}>
                <Box
                  component="table"
                  sx={{
                    width: "100%",
                    borderCollapse: "collapse",
                    "& th": {
                      textAlign: "left",
                      fontSize: 11.5,
                      color: "#8A87A6",
                      textTransform: "uppercase",
                      letterSpacing: ".03em",
                      pb: 1.5,
                      borderBottom: "1px solid #EFEDF9",
                    },
                    "& td": {
                      fontSize: 13.5,
                      color: "#1E1B4B",
                      py: 1.75,
                      borderBottom: "1px solid #F5F4FB",
                    },
                  }}
                >
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Service Request</th>
                      <th>Request ID</th>
                      <th>Status</th>
                      <th>Duration</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((log, rowIndex) => {
                      const sc = statusChip(log.status);
                      const StatusIcon = sc.icon;
                      return (
                        <tr
                          key={log.id}
                          className="log-row"
                          onClick={() => setSelected(log)}
                          style={{
                            cursor: "pointer",
                            animationDelay: `${Math.min(rowIndex, 10) * 0.04}s`,
                            background: selected?.id === log.id ? "#FAF8FF" : "transparent",
                          }}
                        >
                          <td>
                            {log.created_at
                              ? new Date(log.created_at).toLocaleString()
                              : "—"}
                          </td>
                          <td>SR-{log.ticket_id}</td>
                          <td style={{ fontWeight: 700, color: "#6D28D9" }}>
                            {log.request_id}
                          </td>
                          <td>
                            <Chip
                              size="small"
                              icon={<StatusIcon sx={{ fontSize: 14, color: `${sc.fg} !important` }} />}
                              label={sc.label}
                              sx={{ background: sc.bg, color: sc.fg, fontSize: 12 }}
                            />
                          </td>
                          <td>{log.duration_seconds != null ? `${log.duration_seconds}s` : "—"}</td>
                          <td>
                            <Stack direction="row" spacing={0.5}>
                              <IconButton size="small" sx={{ color: "#A6A2C2" }}>
                                <VisibilityRoundedIcon fontSize="small" />
                              </IconButton>
                              <IconButton
                                size="small"
                                sx={{ color: "#A6A2C2", "&:hover": { color: "#DC2626" } }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setConfirmDeleteLog(log);
                                }}
                              >
                                <DeleteRoundedIcon fontSize="small" />
                              </IconButton>
                            </Stack>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Box>
              </Box>
            )}
          </Paper>
        </Grid>

        {selected && (
          <Grid size={{ xs: 12, sm: 5, lg: 4 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 5, border: "1px solid #E6E3F5" }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography sx={{ fontWeight: 700, color: "#1E1B4B" }}>Log Details</Typography>
                <Stack direction="row" spacing={0.5}>
                  <IconButton
                    size="small"
                    sx={{ color: "#A6A2C2", "&:hover": { color: "#DC2626" } }}
                    onClick={() => setConfirmDeleteLog(selected)}
                  >
                    <DeleteRoundedIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" onClick={() => setSelected(null)}>
                    <CloseRoundedIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Stack>

              {(() => {
                const sc = statusChip(selected.status);
                const StatusIcon = sc.icon;
                return (
                  <Chip
                    size="small"
                    icon={<StatusIcon sx={{ fontSize: 14, color: `${sc.fg} !important` }} />}
                    label={`${sc.label} · ${selected.request_id}`}
                    sx={{ background: sc.bg, color: sc.fg, mb: 2 }}
                  />
                );
              })()}

              <Typography sx={{ fontSize: 12.5, color: "#8A87A6" }}>Service Request</Typography>
              <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#1E1B4B", mb: 0.5 }}>
                SR-{selected.ticket_id}
              </Typography>
              {selected.subject && (
                <Typography sx={{ fontSize: 13.5, color: "#635F80", mb: 2 }}>
                  {selected.subject}
                </Typography>
              )}

              <Divider sx={{ my: 2, borderColor: "#EFEDF9" }} />

              <Stack spacing={1.5}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography sx={{ fontSize: 13, color: "#8A87A6" }}>AI Model</Typography>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1E1B4B" }}>
                    {selected.ai_model || "—"}
                  </Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography sx={{ fontSize: 13, color: "#8A87A6" }}>Input Tokens</Typography>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1E1B4B" }}>
                    {selected.input_tokens ?? "—"}
                  </Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography sx={{ fontSize: 13, color: "#8A87A6" }}>Output Tokens</Typography>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1E1B4B" }}>
                    {selected.output_tokens ?? "—"}
                  </Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography sx={{ fontSize: 13, color: "#8A87A6" }}>Duration</Typography>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1E1B4B" }}>
                    {selected.duration_seconds != null ? `${selected.duration_seconds}s` : "—"}
                  </Typography>
                </Stack>
                {selected.change_id && (
                  <Stack direction="row" justifyContent="space-between">
                    <Typography sx={{ fontSize: 13, color: "#8A87A6" }}>Change ID</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1E1B4B" }}>
                      #{selected.change_id}
                    </Typography>
                  </Stack>
                )}
              </Stack>

              <Divider sx={{ my: 2, borderColor: "#EFEDF9" }} />

              <Typography sx={{ fontSize: 13, color: selected.status === "failed" ? "#DC2626" : "#16A34A" }}>
                {selected.error || selected.outcome || "No outcome recorded."}
              </Typography>

              {selected.sections && (
                <Box
                  onClick={() => setDraftOpen(true)}
                  sx={{
                    mt: 3,
                    p: 1.5,
                    borderRadius: 3,
                    border: "1px solid #E6E3F5",
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    cursor: "pointer",
                    color: "#6D28D9",
                    "&:hover": { background: "#FAF8FF" },
                  }}
                >
                  <DescriptionRoundedIcon fontSize="small" />
                  <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>
                    View generated draft
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
        )}
      </Grid>

      <Dialog open={draftOpen} onClose={() => setDraftOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {selected?.sections?.["Change Subject"] || "Generated draft"}
        </DialogTitle>
        <DialogContent dividers>
          {selected?.sections &&
            Object.entries(selected.sections)
              .filter(([key]) =>
                [
                  "Change Description",
                  "Reason for Change",
                  "Impact",
                  "Rollout Plan",
                  "Rollback Plan",
                  "Validation & Testing",
                ].includes(key)
              )
              .map(([key, value]) => (
                <Box key={key} sx={{ mb: 2.5 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: 13.5, color: "#6D28D9", mb: 0.5 }}>
                    {key}
                  </Typography>
                  <Typography sx={{ fontSize: 13.5, color: "#1E1B4B", whiteSpace: "pre-wrap" }}>
                    {value || "—"}
                  </Typography>
                </Box>
              ))}
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!confirmDeleteLog}
        onClose={() => setConfirmDeleteLog(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Delete this log?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 14, color: "#635F80" }}>
            {confirmDeleteLog
              ? `This will permanently remove log ${confirmDeleteLog.request_id} (SR-${confirmDeleteLog.ticket_id}). This can't be undone.`
              : ""}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setConfirmDeleteLog(null)}
            sx={{ textTransform: "none", color: "#635F80" }}
          >
            Cancel
          </Button>
          <Button
            onClick={() => handleDeleteLog(confirmDeleteLog)}
            disabled={deleting}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              color: "#fff",
              background: "#DC2626",
              "&:hover": { background: "#B91C1C" },
            }}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={confirmDeleteAll}
        onClose={() => setConfirmDeleteAll(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Clear all logs?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 14, color: "#635F80" }}>
            This will permanently remove all {logs.length} logged run(s). This can't be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setConfirmDeleteAll(false)}
            sx={{ textTransform: "none", color: "#635F80" }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteAllLogs}
            disabled={deleting}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              color: "#fff",
              background: "#DC2626",
              "&:hover": { background: "#B91C1C" },
            }}
          >
            {deleting ? "Deleting..." : "Delete all"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}