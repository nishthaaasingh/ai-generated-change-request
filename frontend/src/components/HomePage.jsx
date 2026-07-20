import { Box, Stack } from "@mui/material";

import Hero from "./Hero";
import TicketForm from "./TicketForm";
import HowItWorks from "./HowItWorks";

export default function HomePage({ ticketId, setTicketId, onFetch, loading }) {
  return (
    <Box>
      <Hero />

      <Stack spacing={3}>
        <TicketForm
          ticketId={ticketId}
          setTicketId={setTicketId}
          onFetch={onFetch}
          loading={loading}
        />

        <HowItWorks />
      </Stack>
    </Box>
  );
}
