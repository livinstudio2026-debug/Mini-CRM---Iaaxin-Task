import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle,
  IconButton, MenuItem, Pagination, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import api, { errorMessage } from "../api";
import StatusChip from "../components/StatusChip";
import { useToast } from "../components/Toast";
import { useAuth } from "../context/AuthContext";

export default function Leads() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();

  const [leads, setLeads] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [leadToDelete, setLeadToDelete] = useState(null);

  useEffect(() => {
    const timer = setTimeout(loadLeads, 350);
    return () => clearTimeout(timer);
  }, [page, search, status]);

  async function loadLeads() {
    try {
      const res = await api.get("/leads", { params: { page, limit: 5, search, status } });
      setLeads(res.data.leads);
      setTotalPages(res.data.totalPages);
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const onSearch = (e) => { setSearch(e.target.value); setPage(1); };
  const onStatus = (e) => { setStatus(e.target.value); setPage(1); };

  async function confirmDelete() {
    try {
      await api.delete(`/leads/${leadToDelete._id}`);
      toast("Lead deleted");
      setLeadToDelete(null);
      loadLeads();
    } catch (err) {
      toast(errorMessage(err), "error");
    }
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>Leads</Typography>

      <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
        <TextField size="small" label="Search name or email" value={search} onChange={onSearch} sx={{ flex: { xs: "1 1 100%", sm: "0 1 280px" } }} />
        <TextField select size="small" label="Status" value={status} onChange={onStatus} sx={{ flex: { xs: "1 1 0", sm: "0 0 170px" } }}>
          <MenuItem value="">All</MenuItem>
          {["New", "Contacted", "Qualified", "Lost"].map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          ))}
        </TextField>
        <Box sx={{ flexGrow: 1 }} />
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate("/leads/new")}>
          Add Lead
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>Email</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Assigned To</TableCell>
              <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>Company</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {leads.map((lead) => (
              <TableRow key={lead._id} hover>
                <TableCell sx={{ fontWeight: 600 }}>{lead.name}</TableCell>
                <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>{lead.email}</TableCell>
                <TableCell><StatusChip status={lead.status} /></TableCell>
                <TableCell>{lead.assignedTo?.name || "-"}</TableCell>
                <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>{lead.company?.name || "-"}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Edit">
                    <IconButton onClick={() => navigate(`/leads/${lead._id}/edit`)}><EditIcon /></IconButton>
                  </Tooltip>

                  {user.role === "admin" && (
                    <Tooltip title="Delete">
                      <IconButton color="error" onClick={() => setLeadToDelete(lead)}><DeleteIcon /></IconButton>
                    </Tooltip>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {leads.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6, color: "text.secondary" }}>
                  No leads found. Try a different search or add a new lead.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
        <Pagination count={totalPages} page={page} onChange={(e, value) => setPage(value)} color="primary" />
      </Box>

      <Dialog open={!!leadToDelete} onClose={() => setLeadToDelete(null)}>
        <DialogTitle>Delete lead?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {leadToDelete?.name} will be removed from your lead list.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLeadToDelete(null)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={confirmDelete}>Delete lead</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
