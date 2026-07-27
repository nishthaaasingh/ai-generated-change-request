import { useState, useEffect } from "react";
import { keyframes } from "@emotion/react";
import api from "../api/api";
import ApprovalCard from "./approvalcard";
import Autocomplete from "@mui/material/Autocomplete";
import dayjs from "dayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";

import {
  Card,
  TextField,
  Typography,
  Button,
  MenuItem,
  Stack,
  Box,
  Chip,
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

const successPop = keyframes`
  from { opacity: 0; transform: scale(.94) translateY(8px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
`;

const checkPop = keyframes`
  0% { opacity: 0; transform: scale(.4); }
  60% { opacity: 1; transform: scale(1.12); }
  100% { transform: scale(1); }
`;



function AIPreview({
  preview,
  ticketId,
  onCreateAnother,
  onCreated
}) {


const [sections,setSections] = useState({});
const [creating,setCreating] = useState(false);
const [success,setSuccess] = useState(false);
const [changeId,setChangeId] = useState(null);
const [cabMembers, setCabMembers] = useState([]);
const [selectedApprovers, setSelectedApprovers] = useState([]);
const [errors, setErrors] = useState({});

useEffect(()=>{

 if(!preview) return;

 setSections({
   ...(preview.sections || {})
 });

},[preview]);

useEffect(() => {
  const fetchCabMembers = async () => {
    try {
      const response = await api.get("/cab-members");

      console.log("CAB Members:", response.data);

      setCabMembers(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  fetchCabMembers();
}, []);

if(!preview)
 return null;



const handleChange=(field,value)=>{

 setSections(prev=>({

   ...prev,

   [field]:value

 }));

};




const validateMandatoryFields = () => {

  const newErrors = {};

  if (!sections.service || !sections.service.trim()) {
    newErrors.service = "Service is mandatory";
  }

  if (!sections.tested_on_non_prod || !sections.tested_on_non_prod.trim()) {
    newErrors.tested_on_non_prod = "Tested on Non Prod is mandatory";
  }

  if (!sections.planned_start_date) {
    newErrors.planned_start_date = "Planned Start Date is mandatory";
  }

  if (!sections.planned_end_date) {
    newErrors.planned_end_date = "Planned End Date is mandatory";
  }

  setErrors(newErrors);

  return Object.keys(newErrors).length === 0;

};


const createChange=async()=>{

if (!validateMandatoryFields()) {
  alert("Please fill all mandatory fields before creating the Change Request.");
  return;
}

try{

setCreating(true);


const response = await api.post(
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

approver_ids: selectedApprovers,

log_id:
preview.log_id || null,
}

);


setChangeId(response.data.change_id);
setSuccess(true);
if (onCreated) onCreated(response.data.change_id);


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
"#FFFFFF",

border:
"1px solid #E6E3F5",

boxShadow:
"0 10px 24px rgba(30,27,75,.05)"

};



const fieldStyle={

"& .MuiOutlinedInput-root":{

borderRadius:4

}

};


if (success) {
  return (
    <Card
      sx={{
        p: { xs: 4, sm: 6 },
        borderRadius: 5,
        border: "1px solid #E6E3F5",
        textAlign: "center",
        animation: `${successPop} .5s cubic-bezier(.34,1.56,.64,1) both`,
      }}
    >
      <Box
        sx={{
          maxWidth: 440,
          mx: "auto",
        }}
      >
        <Box
          sx={{
            width: 72,
            height: 72,
            mx: "auto",
            mb: 3,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#E9FBF0",
            animation: `${checkPop} .6s .15s cubic-bezier(.34,1.56,.64,1) both`,
          }}
        >
          <VerifiedRoundedIcon sx={{ color: "#16A34A", fontSize: 36 }} />
        </Box>

        <Typography variant="h5" sx={{ fontWeight: 800, color: "#1E1B4B" }}>
          Change Request created
        </Typography>

        <Typography sx={{ color: "#635F80", mt: 1, fontSize: 15 }}>
          {changeId
            ? `Freshservice Change #${changeId} has been created from this service request.`
            : "The Change Request has been created in Freshservice."}
        </Typography>

        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mt: 4,
          }}
        >
          <Button
            size="large"
            onClick={onCreateAnother}
            sx={{
              px: 5,
              py: 1.5,
              color: "#fff",
              background: "linear-gradient(135deg,#6D28D9,#4F46E5)",
              boxShadow: "0 15px 32px rgba(79,70,229,.3)",
              transition: "transform .2s ease, box-shadow .2s ease, background .2s ease",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 20px 40px rgba(79,70,229,.4)",
                background: "linear-gradient(135deg,#5B21B6,#4338CA)",
              },
            }}
          >
            Create another Change Request
          </Button>
        </Box>
      </Box>
    </Card>
  );
}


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
          justifyContent="space-between"
          sx={{ mb: 3 }}
        >

          <Stack direction="row" spacing={1} alignItems="center">
            <DescriptionRoundedIcon
              sx={{ color: "#A6A2C2" }}
            />

            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                background:
                  "linear-gradient(135deg,#6D28D9,#4F46E5)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
                color: "transparent",
                display: "inline-block",
              }}
            >
              General Information
            </Typography>
          </Stack>

          <Chip
            size="small"
            label="AI-suggested"
            sx={{
              background: "rgba(109,40,217,.08)",
              color: "#6D28D9",
              fontSize: 11.5,
              height: 24,
            }}
          />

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
          justifyContent="space-between"
          sx={{ mb: 3 }}
        >

          <Stack direction="row" spacing={1} alignItems="center">
            <AssignmentRoundedIcon
              sx={{ color: "#A6A2C2" }}
            />

            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                background:
                  "linear-gradient(135deg,#6D28D9,#4F46E5)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
                color: "transparent",
                display: "inline-block",
              }}
            >
              Planning Details
            </Typography>
          </Stack>

          <Chip
            size="small"
            label="AI-suggested"
            sx={{
              background: "rgba(109,40,217,.08)",
              color: "#6D28D9",
              fontSize: 11.5,
              height: 24,
            }}
          />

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
      sx={{ color: "#A6A2C2" }}
    />

    <Typography
      variant="h6"
      sx={{
        fontWeight: 700,
        background:
          "linear-gradient(135deg,#6D28D9,#4F46E5)",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
        color: "transparent",
        display: "inline-block",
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
        required
        label="Service"
        value={sections.service || ""}
        onChange={(e) => {
            handleChange("service", e.target.value);
            setErrors((prev) => ({ ...prev, service: undefined }));
        }}
        error={!!errors.service}
        helperText={errors.service}
        sx={fieldStyle}
        >
        <MenuItem value="" disabled>
            <em>Select a service</em>
        </MenuItem>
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
        required
        label="Tested on Non Prod"
        value={sections.tested_on_non_prod || ""}
        onChange={(e) => {
            handleChange("tested_on_non_prod", e.target.value);
            setErrors((prev) => ({ ...prev, tested_on_non_prod: undefined }));
        }}
        error={!!errors.tested_on_non_prod}
        helperText={errors.tested_on_non_prod}
        sx={fieldStyle}
        >
        <MenuItem value="" disabled>
            <em>Select an option</em>
        </MenuItem>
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
        Planned Start Date *
    </Typography>

    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DateTimePicker
        value={
          sections.planned_start_date
            ? dayjs(sections.planned_start_date)
            : null
        }
        onChange={(newValue) => {
          handleChange(
            "planned_start_date",
            newValue && newValue.isValid() ? newValue.toISOString() : ""
          );
          setErrors((prev) => ({ ...prev, planned_start_date: undefined }));
        }}
        format="MM/DD/YYYY, hh:mm A"
        ampm
        slotProps={{
          textField: {
            fullWidth: true,
            required: true,
            error: !!errors.planned_start_date,
            helperText: errors.planned_start_date,
            sx: fieldStyle,
          },
        }}
      />
    </LocalizationProvider>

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
        Planned End Date *
    </Typography>

    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DateTimePicker
        value={
          sections.planned_end_date
            ? dayjs(sections.planned_end_date)
            : null
        }
        onChange={(newValue) => {
          handleChange(
            "planned_end_date",
            newValue && newValue.isValid() ? newValue.toISOString() : ""
          );
          setErrors((prev) => ({ ...prev, planned_end_date: undefined }));
        }}
        format="MM/DD/YYYY, hh:mm A"
        ampm
        slotProps={{
          textField: {
            fullWidth: true,
            required: true,
            error: !!errors.planned_end_date,
            helperText: errors.planned_end_date,
            sx: fieldStyle,
          },
        }}
      />
    </LocalizationProvider>

    </Box>
</Box>

    <Box sx={{ mt: 4 }}>
      <Typography
        variant="body2"
        sx={{
          mb: 1,
          color: "text.secondary",
          fontWeight: 500,
        }}
      >
        CAB Approvers (Optional)
      </Typography>

      <Autocomplete
  multiple
  options={cabMembers}
  getOptionLabel={(option) => option.name}
  value={cabMembers.filter((m) => selectedApprovers.includes(m.id))}
  onChange={(event, value) =>
    setSelectedApprovers(value.map((m) => m.id))
  }
  renderInput={(params) => (
    <TextField
      {...params}
      label="CAB Approvers "
    />
  )}
        sx={{
          "& .MuiOutlinedInput-root": {
            borderRadius: 4,
          },
        }}
      />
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
              "linear-gradient(135deg,#6D28D9,#4F46E5)",
            boxShadow:
              "0 15px 35px rgba(79,70,229,.3)",
            transition: ".3s",

            "&:hover": {
              transform: "translateY(-2px)",
              boxShadow:
                "0 20px 45px rgba(79,70,229,.4)",
              background:
                "linear-gradient(135deg,#5B21B6,#4338CA)",
            },

            "&.Mui-disabled": {
              color: "#fff",
              opacity: .7,
            },
          }}
        >
          {creating
            ? "Creating Change Request..."
            : "Create Change Request"}
        </Button>
      </Box>
    </Box>
  );
}

export default AIPreview;