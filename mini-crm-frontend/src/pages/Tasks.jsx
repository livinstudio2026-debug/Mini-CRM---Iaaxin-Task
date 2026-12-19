import { useEffect, useState } from "react";
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel,
  MenuItem, Paper, Select, Switch, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import api, { errorMessage } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";

const emptyForm = { title: "", lead: "", assignedTo: "", dueDate: "" };

export default function Tasks() {
  const { user } = useAuth();
  const toast = useToast();

  const [tasks, setTasks] = useState([]);
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [onlyMine, setOnlyMine] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const loadTasks = () =>
    api
      .get("/tasks", { params: { mine: onlyMine } })
      .then((res) => setTasks(res.data))
      .catch((err) => setError(errorMessage(err)));

  useEffect(() => {
    loadTasks();
  }, [onlyMine]);

  useEffect(() => {
    api.get("/leads", { params: { limit: 100 } }).then((res) => setLeads(res.data.leads));
    api.get("/users").then((res) => setUsers(res.data));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = "Title is required";
    if (!form.lead) newErrors.lead = "Choose a lead";
    if (!form.assignedTo) newErrors.assignedTo = "Choose a user";
    if (!form.dueDate) newErrors.dueDate = "Choose a due date";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      await api.post("/tasks", form);
      toast("Task created");
      setOpen(false);
      setForm(emptyForm);
      loadTasks();
    } catch (err) {
      toast(errorMessage(err), "error");
    }
  };

  const updateStatus = async (task, status) => {
    try {
      await api.patch(`/tasks/${task._id}/status`, { status });
      toast("Task updated");
      loadTasks();
    } catch (err) {
      toast(errorMessage(err), "error");
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", mb: 3, flexWrap: "wrap", gap: 2 }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>Tasks</Typography>
        <FormControlLabel
          control={<Switch checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} />}
          label="Only my tasks"
        />
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          Add Task
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Lead</TableCell>
              <TableCell>Assigned To</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tasks.map((task) => {

              const isAssignee = task.assignedTo?._id === user.id;
              return (
                <TableRow key={task._id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{task.title}</TableCell>
                  <TableCell>{task.lead?.name || "-"}</TableCell>
                  <TableCell>{task.assignedTo?.name}{isAssignee && " (you)"}</TableCell>
                  <TableCell>{formatDate(task.dueDate)}</TableCell>
                  <TableCell>
                    <Tooltip title={isAssignee ? "" : "Only the assigned user can change this"}>
                      <span>
                        <Select
                          size="small"
                          value={task.status}
                          disabled={!isAssignee}
                          onChange={(e) => updateStatus(task, e.target.value)}
                          sx={{ minWidth: 140, fontWeight: 600 }}
                        >
                          {["Pending", "In Progress", "Completed"].map((s) => (
                            <MenuItem key={s} value={s}>{s}</MenuItem>
                          ))}
                        </Select>
                      </span>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
            {tasks.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 6, color: "text.secondary" }}>
                  No tasks yet. Add a task for one of your leads.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Add Task</DialogTitle>
        <DialogContent>
          <TextField label="Title" name="title" fullWidth margin="normal" value={form.title}
            onChange={handleChange} error={!!errors.title} helperText={errors.title} />
          <TextField select label="Lead" name="lead" fullWidth margin="normal" value={form.lead}
            onChange={handleChange} error={!!errors.lead} helperText={errors.lead}>
            {leads.map((l) => <MenuItem key={l._id} value={l._id}>{l.name}</MenuItem>)}
          </TextField>
          <TextField select label="Assign to" name="assignedTo" fullWidth margin="normal" value={form.assignedTo}
            onChange={handleChange} error={!!errors.assignedTo} helperText={errors.assignedTo}>
            {users.map((u) => <MenuItem key={u._id} value={u._id}>{u.name}</MenuItem>)}
          </TextField>
          <TextField label="Due date" name="dueDate" type="date" fullWidth margin="normal" value={form.dueDate}
            onChange={handleChange} InputLabelProps={{ shrink: true }} error={!!errors.dueDate} helperText={errors.dueDate} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>Add task</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
