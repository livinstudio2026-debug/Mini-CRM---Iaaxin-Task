import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert, Box, Button, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import api, { errorMessage } from "../api";
import StatusChip from "../components/StatusChip";

export default function CompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/companies/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, [id]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return null;

  const { company, leads } = data;

  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/companies")} sx={{ mb: 2 }}>
        All companies
      </Button>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h4" sx={{ mb: 2 }}>{company.name}</Typography>
        <Box sx={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <Box>
            <Typography color="text.secondary" variant="body2">Industry</Typography>
            <Typography sx={{ fontWeight: 600 }}>{company.industry || "-"}</Typography>
          </Box>
          <Box>
            <Typography color="text.secondary" variant="body2">Location</Typography>
            <Typography sx={{ fontWeight: 600 }}>{company.location || "-"}</Typography>
          </Box>
        </Box>
      </Paper>

      <Typography variant="h6" sx={{ mb: 2 }}>Leads from this company ({leads.length})</Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Assigned To</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {leads.map((lead) => (
              <TableRow key={lead._id}>
                <TableCell sx={{ fontWeight: 600 }}>{lead.name}</TableCell>
                <TableCell>{lead.email}</TableCell>
                <TableCell><StatusChip status={lead.status} /></TableCell>
                <TableCell>{lead.assignedTo?.name || "-"}</TableCell>
              </TableRow>
            ))}
            {leads.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 5, color: "text.secondary" }}>
                  No leads linked to this company yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
