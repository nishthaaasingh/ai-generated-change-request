import { Box, Typography } from "@mui/material";

export default function CartoonTV({ children }) {
  return (
    <Box
      sx={{
        position: "relative",
        mb: 8,
      }}
    >
      {/* Antenna */}

      <Box
        sx={{
          position: "absolute",
          top: -32,
          left: "50%",
          width: 90,
          height: 50,
          transform: "translateX(-50%)",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            width: 4,
            height: 36,
            bgcolor: "#3556B5",
            transform: "rotate(-35deg)",
            left: 16,
          }}
        />

        <Box
          sx={{
            position: "absolute",
            width: 4,
            height: 36,
            bgcolor: "#3556B5",
            transform: "rotate(35deg)",
            right: 16,
          }}
        />

        <Box
          sx={{
            position: "absolute",
            width: 16,
            height: 16,
            borderRadius: "50%",
            bgcolor: "#EC4899",
            left: 2,
          }}
        />

        <Box
          sx={{
            position: "absolute",
            width: 16,
            height: 16,
            borderRadius: "50%",
            bgcolor: "#EC4899",
            right: 2,
          }}
        />
      </Box>

      <Box
        sx={{
          borderRadius: "36px",
          p: 2,
          background:
            "linear-gradient(135deg,#EC4899 0%,#C026D3 35%,#8B5CF6 70%,#7C3AED 100%)",
          boxShadow:
            "0 25px 60px rgba(124,58,237,.28)",
        }}

      >
        <Box
          sx={{
            bgcolor: "#f6cede",
            border: "3px solid #2B2B2B",
            borderRadius: 4,
            py: 5,
            textAlign: "center",
          }}
        >
          <Typography
            variant="h3"
            sx={{
              fontFamily: "'Fredoka', sans-serif",
              fontWeight: 600,
              letterSpacing: ".5px",
            }}
          >
            Generate the Change Request
          </Typography>

          <Typography
            sx={{
              mt: 1,
              color: "#6B7280",
              fontSize: 15,
              fontWeight: 500,
            }}
          >
            Transform your service requests into Freshservice change requests with AI, powered by Amazon Bedrock.
          </Typography>

          <Box mt={4}>
            {children}
          </Box>

        </Box>
      </Box>
    </Box>
  );
}