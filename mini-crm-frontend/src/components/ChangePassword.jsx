import { useState } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import api, { errorMessage } from "../api";
import { useToast } from "./Toast";

const empty = { currentPassword: "", newPassword: "" };

export default function ChangePassword({ open, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const close = () => {
    setForm(empty);
    setError("");
    onClose();
  };

  const handleSave = async () => {
    if (!form.currentPassword || !form.newPassword) return setError("Fill in both fields");
    if (form.newPassword.length < 6) return setError("New password must be at least 6 characters");

    try {
      await api.patch("/auth/change-password", form);
      toast("Password changed");
      close();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="xs">
      <DialogTitle>Change password</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
        <TextField label="Current password" name="currentPassword" type="password" fullWidth margin="normal"
          value={form.currentPassword} onChange={handleChange} />
        <TextField label="New password" name="newPassword" type="password" fullWidth margin="normal"
          value={form.newPassword} onChange={handleChange} />
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={close}>Cancel</Button>
        <Button variant="contained" onClick={handleSave}>Save password</Button>
      </DialogActions>
    </Dialog>
  );
}
