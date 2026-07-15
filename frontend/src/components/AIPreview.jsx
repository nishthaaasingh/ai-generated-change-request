import { useState, useEffect } from "react";
import api from "../api/api";

import {
  Card,
  Grid,
  TextField,
  Typography,
  Button,
  MenuItem,
  Snackbar,
  Alert,
  Stack,
  Box,
} from "@mui/material";


import DescriptionRoundedIcon 
from "@mui/icons-material/DescriptionRounded";

import AssignmentRoundedIcon 
from "@mui/icons-material/AssignmentRounded";

import VerifiedRoundedIcon 
from "@mui/icons-material/VerifiedRounded";

import CloudUploadRoundedIcon 
from "@mui/icons-material/CloudUploadRounded";

import RocketLaunchRoundedIcon 
from "@mui/icons-material/RocketLaunchRounded";



function AIPreview({
  preview,
  ticketId
}) {


const [sections,setSections] = useState({});
const [creating,setCreating] = useState(false);
const [success,setSuccess] = useState(false);



useEffect(()=>{

 if(!preview) return;

 setSections({

   ...(preview.sections || {}),

   service:
     preview.service || "",

   tested_on_non_prod:
     preview.tested_on_non_prod || "Yes",

   planned_start_date:
     preview.planned_start_date || "",

   planned_end_date:
     preview.planned_end_date || ""

 });

},[preview]);



if(!preview)
 return null;



const handleChange=(field,value)=>{

 setSections(prev=>({

   ...prev,

   [field]:value

 }));

};




const createChange=async()=>{


try{

setCreating(true);


await api.post(
"/create-change",
{

ticket_id:Number(ticketId),

subject:
sections["Change Subject"],


description:
sections["Change Description"],


reason:
sections["Reason for Change"],


impact:
sections["Impact"],


rollout_plan:
sections["Rollout Plan"],


rollback_plan:
sections["Rollback Plan"],


validation:
sections["Validation & Testing"],


service:
sections.service,


tested_on_non_prod:
sections.tested_on_non_prod,


planned_start_date:
sections.planned_start_date
?
new Date(
sections.planned_start_date
).toISOString()
:
"",


planned_end_date:
sections.planned_end_date
?
new Date(
sections.planned_end_date
).toISOString()
:
"",
}

);


setSuccess(true);


}
catch(err){

console.log(err);

alert(
err.response?.data?.detail ||
"Unable to create Change Request"
);


}
finally{

setCreating(false);

}


};




const sectionStyle={

p:4,

mb:4,

borderRadius:5,

background:
"linear-gradient(135deg,#FFFFFF,#FCF7FF)",

border:
"1px solid rgba(124,58,237,.12)",

boxShadow:
"0 15px 35px rgba(124,58,237,.08)"

};



const fieldStyle={

"& .MuiOutlinedInput-root":{

borderRadius:4

}

};



return (

<Box
sx={{
p:1
}}
>

      {/* ------------------------------ */}
      {/* General Information            */}
      {/* ------------------------------ */}

      <Card sx={sectionStyle}>

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ mb: 3 }}
        >

          <DescriptionRoundedIcon
            sx={{ color: "#EC4899" }}
          />

          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              background:
                "linear-gradient(135deg,#EC4899,#7C3AED)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            General Information
          </Typography>

        </Stack>

        <TextField

          fullWidth

          label="Change Subject"

          value={sections["Change Subject"] || ""}

          onChange={(e) =>
            handleChange(
              "Change Subject",
              e.target.value
            )
          }

          sx={{
            ...fieldStyle,
            mb: 3,
          }}

        />

        <TextField
            fullWidth
            multiline
            rows={6}
            label="Change Description"
            value={
                sections["Change Description"] || ""
            }
            onChange={(e) =>
                handleChange(
                "Change Description",
                e.target.value
                )
            }
            sx={{
                ...fieldStyle,

                "& textarea": {
                lineHeight: 1.6,
                }
            }}
            />

      </Card>

      {/* ------------------------------ */}
      {/* Planning                       */}
      {/* ------------------------------ */}

      <Card sx={sectionStyle}>

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ mb: 3 }}
        >

          <AssignmentRoundedIcon
            sx={{ color: "#8B5CF6" }}
          />

          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              background:
                "linear-gradient(135deg,#EC4899,#7C3AED)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Planning Details
          </Typography>

        </Stack>

        <TextField

          fullWidth

          multiline

          rows={4}

          label="Reason for Change"

          value={
            sections["Reason for Change"] || ""
          }

          onChange={(e) =>
            handleChange(
              "Reason for Change",
              e.target.value
            )
          }

          sx={{
            ...fieldStyle,
            mb: 3,
          }}

        />

        <TextField

          fullWidth

          multiline

          rows={4}

          label="Impact"

          value={
            sections["Impact"] || ""
          }

          onChange={(e) =>
            handleChange(
              "Impact",
              e.target.value
            )
          }

          sx={{
            ...fieldStyle,
            mb: 3,
          }}

        />

        <TextField

          fullWidth

          multiline

          rows={8}

          label="Rollout Plan"

          value={
            sections["Rollout Plan"] || ""
          }

          onChange={(e) =>
            handleChange(
              "Rollout Plan",
              e.target.value
            )
          }

          sx={{
            ...fieldStyle,
            mb: 3,
          }}

        />

        <TextField

          fullWidth

          multiline

          rows={7}

          label="Rollback Plan"

          value={
            sections["Rollback Plan"] || ""
          }

          onChange={(e) =>
            handleChange(
              "Rollback Plan",
              e.target.value
            )
          }

          sx={fieldStyle}

        />

        <TextField

            fullWidth

            multiline

            rows={7}

            label="Validation & Testing"

            value={
                sections["Validation & Testing"] || ""
            }

            onChange={(e)=>
                handleChange(
                "Validation & Testing",
                e.target.value
                )
            }

            sx={{
                ...fieldStyle,
                mt:3
            }}

            />

      </Card>

      {/* ------------------------------ */}
{/* Deployment                     */}
{/* ------------------------------ */}

<Card sx={sectionStyle}>

  <Stack
    direction="row"
    spacing={1}
    alignItems="center"
    sx={{ mb: 3 }}
  >

    <CloudUploadRoundedIcon
      sx={{ color: "#7C3AED" }}
    />

    <Typography
      variant="h6"
      sx={{
        fontWeight: 700,
        background:
          "linear-gradient(135deg,#EC4899,#7C3AED)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
    >
      Properties for Change Request
    </Typography>

  </Stack>


    <Box
    sx={{
        display: "grid",
        gridTemplateColumns: {
        xs: "1fr",
        md: "repeat(2, 1fr)",
        },
        gap: 3,
        mt: 2,
    }}
    >

    {/* Service */}

    <Box>
        <TextField
        fullWidth
        select
        label="Service"
        value={sections.service || ""}
        onChange={(e) =>
            handleChange("service", e.target.value)
        }
        sx={fieldStyle}
        >
        <MenuItem value="Security Group">Security Group</MenuItem>
        <MenuItem value="EC2">EC2</MenuItem>
        <MenuItem value="EKS">EKS</MenuItem>
        <MenuItem value="Load Balancer">Load Balancer</MenuItem>
        <MenuItem value="CloudWatch">CloudWatch</MenuItem>
        <MenuItem value="Lambda">Lambda</MenuItem>
        <MenuItem value="IAM">IAM</MenuItem>
        </TextField>
    </Box>

    {/* Tested on Non Prod */}

    <Box>
        <TextField
        fullWidth
        select
        label="Tested on Non Prod"
        value={sections.tested_on_non_prod || "Yes"}
        onChange={(e) =>
            handleChange("tested_on_non_prod", e.target.value)
        }
        sx={fieldStyle}
        >
        <MenuItem value="Yes">Yes</MenuItem>
        <MenuItem value="No">No</MenuItem>
        <MenuItem value="Not Required">Not Required</MenuItem>
        </TextField>
    </Box>

    {/* Planned Start Date */}

    <Box>

    <Typography
        variant="body2"
        sx={{
        mb: 1,
        color: "text.secondary",
        fontWeight: 500,
        }}
    >
        Planned Start Date
    </Typography>

    <TextField
        fullWidth
        type="datetime-local"
        value={
        sections.planned_start_date
            ? sections.planned_start_date.replace("Z", "").slice(0, 16)
            : ""
        }
        onChange={(e) =>
        handleChange("planned_start_date", e.target.value)
        }
        sx={fieldStyle}
    />

    </Box>
    {/* Planned End Date */}
    <Box>

    <Typography
        variant="body2"
        sx={{
        mb: 1,
        color: "text.secondary",
        fontWeight: 500,
        }}
    >
        Planned End Date
    </Typography>

    <TextField
        fullWidth
        type="datetime-local"
        value={
        sections.planned_end_date
            ? sections.planned_end_date.replace("Z", "").slice(0, 16)
            : ""
        }
        onChange={(e) =>
        handleChange("planned_end_date", e.target.value)
        }
        sx={fieldStyle}
    />

    </Box>
    </Box>


</Card>
      <Box
        sx={{
          mt: 5,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Button
          size="large"
          startIcon={<RocketLaunchRoundedIcon />}
          onClick={createChange}
          disabled={creating}
          sx={{
            px: 7,
            py: 1.8,
            borderRadius: "999px",
            textTransform: "none",
            fontWeight: 700,
            fontSize: 16,
            color: "#fff",
            background:
              "linear-gradient(135deg,#EC4899 0%,#8B5CF6 100%)",
            boxShadow:
              "0 15px 35px rgba(236,72,153,.35)",
            transition: ".3s",

            "&:hover": {
              transform: "translateY(-2px)",
              boxShadow:
                "0 20px 45px rgba(124,58,237,.45)",
              background:
                "linear-gradient(135deg,#DB2777,#7C3AED)",
            },

            "&.Mui-disabled": {
              color: "#fff",
              opacity: .7,
            },
          }}
        >
          {creating
            ? "Creating Change Request..."
            : "🚀 Create Change Request"}
        </Button>
      </Box>

      <Snackbar
        open={success}
        autoHideDuration={4000}
        onClose={() => setSuccess(false)}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity="success"
          variant="filled"
          sx={{
            borderRadius: 3,
            fontWeight: 600,
          }}
        >
          🎉 Change Request created successfully!
        </Alert>
      </Snackbar>

    </Box>
  );
}

export default AIPreview;