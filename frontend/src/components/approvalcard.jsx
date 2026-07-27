// src/components/ApprovalCard.jsx

import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Button,
  Chip,
  Divider,
  Box,
} from "@mui/material";

import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import PendingActionsRoundedIcon from "@mui/icons-material/PendingActionsRounded";


function ApprovalCard({
  changeRequest,
  onApprove,
  onReject,
  status = "Pending Review",
}) {

  const getStatusColor = () => {
    if (status === "Approved") return "success";
    if (status === "Rejected") return "error";

    return "warning";
  };


  return (
    <Card
      sx={{
        mt: 3,
        borderRadius: 4,
        background:
          "linear-gradient(135deg, #ffffff 0%, #faf5ff 100%)",
        border: "1px solid rgba(124,58,237,0.2)",
        boxShadow:
          "0 8px 25px rgba(124,58,237,0.12)",
      }}
    >

      <CardContent>

        {/* Header */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >

          <Stack direction="row" spacing={1} alignItems="center">

            <PendingActionsRoundedIcon
              sx={{
                color:"#7C3AED"
              }}
            />

            <Typography
              variant="h6"
              fontWeight={700}
            >
              Change Request Approval
            </Typography>

          </Stack>


          <Chip
            label={status}
            color={getStatusColor()}
            size="small"
          />

        </Stack>


        <Divider sx={{mb:2}} />


        {/* CR Details */}
        <Stack spacing={1.5}>

          <Typography>
            <b>Title:</b>{" "}
            {changeRequest?.title || "AI Generated Change Request"}
          </Typography>


          <Typography>
            <b>Service:</b>{" "}
            {changeRequest?.service || "N/A"}
          </Typography>


          <Typography>
            <b>Risk:</b>{" "}
            {changeRequest?.risk || "Not Available"}
          </Typography>


          <Typography>
            <b>Planned Start:</b>{" "}
            {changeRequest?.plannedStart || "N/A"}
          </Typography>


        </Stack>


        {/* Summary */}
        <Box
          sx={{
            mt:3,
            p:2,
            borderRadius:3,
            background:"#f5f3ff"
          }}
        >

          <Typography
            variant="subtitle2"
            fontWeight={700}
          >
            AI Summary
          </Typography>


          <Typography
            variant="body2"
            sx={{
              mt:1,
              color:"#4b5563"
            }}
          >
            {changeRequest?.summary ||
              "Review AI generated change details before approval."
            }
          </Typography>

        </Box>


        {/* Actions */}

        {status === "Pending Review" && (

          <Stack
            direction="row"
            spacing={2}
            justifyContent="flex-end"
            mt={3}
          >

            <Button
              variant="outlined"
              color="error"
              startIcon={<CancelRoundedIcon />}
              onClick={onReject}
              sx={{
                borderRadius:3,
                textTransform:"none"
              }}
            >
              Reject
            </Button>


            <Button
              variant="contained"
              startIcon={<CheckCircleRoundedIcon />}
              onClick={onApprove}
              sx={{
                borderRadius:3,
                textTransform:"none",
                background:
                  "linear-gradient(90deg,#7C3AED,#EC4899)"
              }}
            >
              Approve & Create CR
            </Button>


          </Stack>

        )}

      </CardContent>

    </Card>
  );
}


export default ApprovalCard;