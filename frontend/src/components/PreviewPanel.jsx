import { useState } from "react";

import {
    Card,
    Grid,
    TextField,
    Typography,
    Button,
    MenuItem,
} from "@mui/material";

import api from "../api/api";

function PreviewPanel({ preview, ticketId }) {

    const [sections, setSections] = useState(preview.sections);

    const handleChange = (field, value) => {

        setSections({
            ...sections,
            [field]: value,
        });

    };

    const createChange = async () => {

        try {

            await api.post("/create-change", {

                ticket_id: ticketId,

                subject: sections["Change Subject"],

                description: sections["Change Description"],

                reason: sections["Reason for Change"],

                impact: sections["Impact"],

                rollout_plan: sections["Rollout Plan"],

                rollback_plan: sections["Rollback Plan"],

                validation: sections["Validation & Testing"],

                tested_on_non_prod:
                    sections["tested_on_non_prod"],

                planned_start_date:
                    sections["planned_start_date"],

                planned_end_date:
                    sections["planned_end_date"],

                service:
                    sections["service"],

            });

            alert("Change created successfully!");

        }

        catch(err){

            alert(
                err.response?.data?.detail ||
                "Unable to create Change."
            );

        }

    };

    return (

        <Card sx={{ mt:4,p:4,borderRadius:4 }}>

            <Typography
            variant="h5"
            sx={{
                mb:3,
                color:"#7C3AED",
                fontWeight:700
            }}
            >
                AI Generated Change Request
            </Typography>

        </Card>

);

}