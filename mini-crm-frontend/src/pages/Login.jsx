import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Alert, Box, Button, Paper, TextField, Typography } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../api";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    const newErrors = {};
    if (!form.email.trim()) newErrors.email = "Email is required";
    if (!form.password) newErrors.password = "Password is required";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      setSubmitting(true);
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setApiError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>

      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "center",
          flex: 1,
          p: 8,
          color: "#fff",
          background: "linear-gradient(150deg, #0B2B26 0%, #0E7C66 100%)",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 6 }}>
          Mini <span style={{ color: "#F5A623" }}>CRM</span>
        </Typography>
        <Typography variant="h3" sx={{ fontWeight: 800, lineHeight: 1.15, mb: 2 }}>
          Keep every lead moving.
        </Typography>
        <Typography sx={{ opacity: 0.8, maxWidth: 420 }}>
          Track leads, companies and follow-up tasks in one simple place.
        </Typography>
      </Box>

      <Box sx={{ flex: 1, display: "grid", placeItems: "center", p: 2, bgcolor: "background.default" }}>
        <Paper
          component="form"
          onSubmit={handleSubmit}
          noValidate
          sx={{ p: 4, width: "100%", maxWidth: 400, boxShadow: "0 10px 40px rgba(11,43,38,0.08)" }}
        >
          <Typography variant="h5" sx={{ mb: 0.5 }}>
            Welcome back
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Log in to your account
          </Typography>

          {apiError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {apiError}
            </Alert>
          )}

          <TextField
            label="Email"
            name="email"
            type="email"
            fullWidth
            margin="normal"
            value={form.email}
            onChange={handleChange}
            error={!!errors.email}
            helperText={errors.email}
          />
          <TextField
            label="Password"
            name="password"
            type="password"
            fullWidth
            margin="normal"
            value={form.password}
            onChange={handleChange}
            error={!!errors.password}
            helperText={errors.password}
          />

          <Button type="submit" variant="contained" size="large" fullWidth disabled={submitting} sx={{ mt: 2 }}>
            {submitting ? "Logging in..." : "Login"}
          </Button>

          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 3 }}>
            Demo: admin@crm.com / password123
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
}
