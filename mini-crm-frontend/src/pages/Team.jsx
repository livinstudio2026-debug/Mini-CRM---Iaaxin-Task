import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import {
  Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import api, { errorMessage } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";

const emptyForm = { name: "", email: "", password: "", role: "user" };

export default function Team() {
  const { user } = useAuth();
  const toast = useToast();

  const [team, setTeam] = useState([]);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");

  const loadTeam = () =>
    api
      .get("/users")
      .then((res) => setTeam(res.data))
      .catch((err) => setError(errorMessage(err)));

  useEffect(() => {
    loadTeam();
  }, []);

  if (user.role !== "admin") return <Navigate to="/" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const closeDialog = () => {
    setOpen(false);
    setForm(emptyForm);
    setErrors({});
    setApiError("");
  };

  const handleCreate = async () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) newErrors.email = "Enter a valid email";
    if (form.password.length < 6) newErrors.password = "Password must be at least 6 characters";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      await api.post("/users", form);
      toast("Team member added");
      closeDialog();
      loadTeam();
    } catch (err) {
      setApiError(errorMessage(err));
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>Team</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          Add User
        </Button>
      </Box>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Share the email and temporary password with the new member. They can change it after logging in.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {team.map((member) => (
              <TableRow key={member._id} hover>
                <TableCell sx={{ fontWeight: 600 }}>{member.name}</TableCell>
                <TableCell>{member.email}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={member.role === "admin" ? "Admin" : "Salesperson"}
                    sx={{
                      fontWeight: 700,
                      bgcolor: member.role === "admin" ? "#FFF1D6" : "#DDF5EE",
                      color: member.role === "admin" ? "#9A6200" : "#0E7C66",
                    }}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={closeDialog} fullWidth maxWidth="xs">
        <DialogTitle>Add team member</DialogTitle>
        <DialogContent>
          {apiError && <Alert severity="error" sx={{ mt: 1 }}>{apiError}</Alert>}
          <TextField label="Name" name="name" fullWidth margin="normal" value={form.name}
            onChange={handleChange} error={!!errors.name} helperText={errors.name} />
          <TextField label="Email" name="email" fullWidth margin="normal" value={form.email}
            onChange={handleChange} error={!!errors.email} helperText={errors.email} />
          <TextField label="Temporary password" name="password" type="password" fullWidth margin="normal"
            value={form.password} onChange={handleChange} error={!!errors.password} helperText={errors.password} />
          <TextField select label="Role" name="role" fullWidth margin="normal" value={form.role} onChange={handleChange}>
            <MenuItem value="user">Salesperson (user)</MenuItem>
            <MenuItem value="admin">Manager (admin)</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={closeDialog}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>Add user</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
