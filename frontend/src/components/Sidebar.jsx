import { Box, Stack, Typography } from "@mui/material";
import { keyframes } from "@emotion/react";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import GridViewRoundedIcon from "@mui/icons-material/GridViewRounded";
import ListAltRoundedIcon from "@mui/icons-material/ListAltRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";

const items = [
  { key: "home", icon: GridViewRoundedIcon, label: "Home" },
  { key: "logging", icon: ListAltRoundedIcon, label: "Logging" },
];

const ITEM_HEIGHT = 44;
const ITEM_GAP = 6;

const glow = keyframes`
  0%, 100% { box-shadow: 0 8px 20px rgba(79,70,229,.45); }
  50% { box-shadow: 0 8px 28px rgba(109,40,217,.7); }
`;

const fadeSlideIn = keyframes`
  from { opacity: 0; transform: translateX(-8px); }
  to { opacity: 1; transform: translateX(0); }
`;

function NavItem({ icon: Icon, label, active, onClick, index }) {
  return (
    <Stack
      direction="row"
      spacing={1.5}
      alignItems="center"
      onClick={onClick}
      sx={{
        position: "relative",
        zIndex: 1,
        height: ITEM_HEIGHT,
        px: 2,
        borderRadius: 3,
        cursor: "pointer",
        color: active ? "#fff" : "rgba(255,255,255,.55)",
        transition: "color .25s ease",
        animation: `${fadeSlideIn} .4s ease both`,
        animationDelay: `${index * 0.05}s`,
        "&:hover": {
          color: "rgba(255,255,255,.95)",
        },
        "&:hover .nav-icon": {
          transform: "translateX(3px)",
        },
      }}
    >
      <Box
        className="nav-icon"
        sx={{
          display: "flex",
          alignItems: "center",
          transition: "transform .25s cubic-bezier(.34,1.56,.64,1)",
        }}
      >
        <Icon fontSize="small" />
      </Box>
      <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{label}</Typography>

      {active && (
        <Box
          sx={{
            position: "absolute",
            right: 10,
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 0 8px rgba(255,255,255,.8)",
          }}
        />
      )}
    </Stack>
  );
}

export default function Sidebar({ page, onNavigate, onLogout }) {
  const activeIndex = Math.max(
    0,
    items.findIndex((i) => i.key === page)
  );

  return (
    <Box
      sx={{
        display: { xs: "none", md: "flex" },
        flexDirection: "column",
        justifyContent: "space-between",
        position: "fixed",
        left: 0,
        top: 0,
        bottom: 0,
        width: 220,
        pt: 5,
        pb: 3,
        px: 2,
        background: "#161245",
        zIndex: 10,
      }}
    >
      <Stack spacing={5}>
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ px: 1 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 2.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg,#6D28D9,#4F46E5)",
              animation: `${glow} 3.5s ease-in-out infinite`,
              transition: "transform .3s cubic-bezier(.34,1.56,.64,1)",
              "&:hover": { transform: "scale(1.08) rotate(-4deg)" },
            }}
          >
            <BoltRoundedIcon sx={{ color: "#fff", fontSize: 19 }} />
          </Box>
          <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>
            AI Change Generator
          </Typography>
        </Stack>

        <Box sx={{ position: "relative" }}>
          {/* sliding active-pill indicator */}
          <Box
            sx={{
              position: "absolute",
              top: activeIndex * (ITEM_HEIGHT + ITEM_GAP),
              left: 0,
              width: "100%",
              height: ITEM_HEIGHT,
              borderRadius: 3,
              background:
                "linear-gradient(135deg, rgba(109,40,217,.35), rgba(79,70,229,.35))",
              border: "1px solid rgba(255,255,255,.08)",
              transition: "top .3s cubic-bezier(.34,1.56,.64,1)",
            }}
          />

          <Stack spacing={`${ITEM_GAP}px`}>
            {items.map((item, index) => (
              <NavItem
                key={item.key}
                index={index}
                icon={item.icon}
                label={item.label}
                active={page === item.key}
                onClick={() => onNavigate(item.key)}
              />
            ))}
          </Stack>
        </Box>
      </Stack>

      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
        justifyContent="space-between"
        onClick={onLogout}
        sx={{
          px: 1,
          py: 1,
          borderRadius: 3,
          cursor: "pointer",
          transition: "background .2s ease",
          "&:hover": { background: "rgba(255,255,255,.06)" },
          "&:hover .logout-icon": {
            transform: "translateX(3px)",
            color: "rgba(255,255,255,.8)",
          },
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(255,255,255,.08)",
              color: "rgba(255,255,255,.6)",
            }}
          >
            <PersonRoundedIcon fontSize="small" />
          </Box>
          <Typography sx={{ fontSize: 12.5, color: "rgba(255,255,255,.5)" }}>
            admin
          </Typography>
        </Stack>
        <LogoutRoundedIcon
          className="logout-icon"
          sx={{
            fontSize: 17,
            color: "rgba(255,255,255,.4)",
            transition: "transform .2s ease, color .2s ease",
          }}
        />
      </Stack>
    </Box>
  );
}