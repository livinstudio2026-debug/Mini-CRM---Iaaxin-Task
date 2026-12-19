import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import api, { errorMessage } from "../api";
import { useToast } from "../components/Toast";

export default function Companies() {
  const navigate = useNavigate();
  const toast = useToast();

  const [companies, setCompanies] = useState([]);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", industry: "", location: "" });
  const [nameError, setNameError] = useState("");

  const loadCompanies = () =>
    api
      .get("/companies")
      .then((res) => setCompanies(res.data))
      .catch((err) => setError(errorMessage(err)));

  useEffect(() => {
    loadCompanies();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async () => {
    if (!form.name.trim()) return setNameError("Company name is required");
    try {
      await api.post("/companies", form);
      toast("Company added");
      setOpen(false);
      setForm({ name: "", industry: "", location: "" });
      setNameError("");
      loadCompanies();
    } catch (err) {
      toast(errorMessage(err), "error");
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>Companies</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          Add Company
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Company Name</TableCell>
              <TableCell>Industry</TableCell>
              <TableCell>Location</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {companies.map((c) => (
              <TableRow key={c._id} hover sx={{ cursor: "pointer" }} onClick={() => navigate(`/companies/${c._id}`)}>
                <TableCell sx={{ fontWeight: 600 }}>{c.name}</TableCell>
                <TableCell>{c.industry || "-"}</TableCell>
                <TableCell>{c.location || "-"}</TableCell>
              </TableRow>
            ))}
            {companies.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} align="center" sx={{ py: 6, color: "text.secondary" }}>
                  No companies yet. Add your first company.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Add Company</DialogTitle>
        <DialogContent>
          <TextField label="Company name" name="name" fullWidth margin="normal" value={form.name}
            onChange={handleChange} error={!!nameError} helperText={nameError} />
          <TextField label="Industry" name="industry" fullWidth margin="normal" value={form.industry} onChange={handleChange} />
          <TextField label="Location" name="location" fullWidth margin="normal" value={form.location} onChange={handleChange} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>Add company</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
