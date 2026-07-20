import { createTheme } from "@mui/material/styles";

// ---------------------------------------------------------------------------
// Design tokens
// ---------------------------------------------------------------------------
export const tokens = {
  ink: "#1E1B4B",
  sidebarBg: "#161245",
  sidebarBgActive: "#241D63",
  bodyBg: "#F3F3FC",
  surface: "#FFFFFF",
  textSecondary: "#635F80",
  primary: "#6D28D9",
  primary2: "#4F46E5",
  accent: "#A855F7",
  border: "#E6E3F5",
  success: "#16A34A",
  successBg: "#E9FBF0",
  warning: "#D97706",
  warningBg: "#FEF3C7",
  danger: "#DC2626",
  dangerBg: "#FEE9E9",
  gradient: "linear-gradient(135deg,#6D28D9 0%,#4F46E5 100%)",
};

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: tokens.primary },
    secondary: { main: tokens.primary2 },
    background: { default: tokens.bodyBg, paper: tokens.surface },
    text: { primary: tokens.ink, secondary: tokens.textSecondary },
    success: { main: tokens.success },
    warning: { main: tokens.warning },
    error: { main: tokens.danger },
  },
  typography: {
    fontFamily: "'Inter', system-ui, sans-serif",
    h1: { fontFamily: "'Sora', sans-serif" },
    h2: { fontFamily: "'Sora', sans-serif" },
    h3: { fontFamily: "'Sora', sans-serif" },
    h4: { fontFamily: "'Sora', sans-serif" },
    h5: { fontFamily: "'Sora', sans-serif", fontWeight: 700 },
    h6: { fontFamily: "'Sora', sans-serif", fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: { borderRadius: 14 },
  components: {
    MuiTextField: {
      defaultProps: { size: "medium" },
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 12,
            "& fieldset": { borderColor: tokens.border },
            "&:hover fieldset": { borderColor: tokens.primary2 },
            "&.Mui-focused fieldset": {
              borderColor: tokens.primary,
              borderWidth: 2,
            },
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 12 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
      },
    },
  },
});

export default theme;
