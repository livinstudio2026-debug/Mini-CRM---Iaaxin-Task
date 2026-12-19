import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Box, Button, MenuItem, Paper, TextField, Typography } from "@mui/material";
import api, { errorMessage } from "../api";
import { useToast } from "../components/Toast";

export default function LeadForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({ name: "", email: "", phone: "", status: "New", assignedTo: "", company: "" });
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    api.get("/users").then((res) => setUsers(res.data));
    api.get("/companies").then((res) => setCompanies(res.data));

    if (id) {
      api
        .get(`/leads/${id}`)
        .then((res) => {
          const lead = res.data;
          setForm({
            name: lead.name,
            email: lead.email,
            phone: lead.phone || "",
            status: lead.status,
            assignedTo: lead.assignedTo || "",
            company: lead.company || "",
          });
        })
        .catch((err) => setApiError(errorMessage(err)));
    }
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setApiError("");

    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) newErrors.email = "Enter a valid email";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      if (id) {
        await api.put(`/leads/${id}`, form);
        toast("Lead updated");
      } else {
        await api.post("/leads", form);
        toast("Lead created");
      }
      navigate("/leads");
    } catch (err) {
      setApiError(errorMessage(err));
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>{id ? "Edit Lead" : "Add Lead"}</Typography>

      <Paper component="form" onSubmit={handleSave} noValidate sx={{ p: { xs: 2.5, sm: 4 }, maxWidth: 560 }}>
        {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}

        <TextField label="Name" name="name" fullWidth margin="normal" value={form.name} onChange={handleChange}
          error={!!errors.name} helperText={errors.name} />
        <TextField label="Email" name="email" fullWidth margin="normal" value={form.email} onChange={handleChange}
          error={!!errors.email} helperText={errors.email} />
        <TextField label="Phone" name="phone" fullWidth margin="normal" value={form.phone} onChange={handleChange} />

        <TextField select label="Status" name="status" fullWidth margin="normal" value={form.status} onChange={handleChange}>
          {["New", "Contacted", "Qualified", "Lost"].map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          ))}
        </TextField>

        <TextField select label="Assigned To" name="assignedTo" fullWidth margin="normal" value={form.assignedTo} onChange={handleChange}>
          <MenuItem value="">Unassigned</MenuItem>
          {users.map((u) => (
            <MenuItem key={u._id} value={u._id}>{u.name}</MenuItem>
          ))}
        </TextField>

        <TextField select label="Company" name="company" fullWidth margin="normal" value={form.company} onChange={handleChange}>
          <MenuItem value="">No company</MenuItem>
          {companies.map((c) => (
            <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
          ))}
        </TextField>

        <Box sx={{ display: "flex", gap: 2, mt: 3 }}>
          <Button type="submit" variant="contained">Save</Button>
          <Button variant="outlined" onClick={() => navigate("/leads")}>Cancel</Button>
        </Box>
      </Paper>
    </Box>
  );
}
