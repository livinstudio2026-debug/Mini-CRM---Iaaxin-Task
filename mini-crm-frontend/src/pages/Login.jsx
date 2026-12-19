import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  Alert, Box, Button, Chip, IconButton, InputAdornment, Paper, TextField, Typography,
} from "@mui/material";
import EmailIcon from "@mui/icons-material/EmailOutlined";
import LockIcon from "@mui/icons-material/LockOutlined";
import Visibility from "@mui/icons-material/VisibilityOutlined";
import VisibilityOff from "@mui/icons-material/VisibilityOffOutlined";
import PeopleIcon from "@mui/icons-material/PeopleAltRounded";
import BusinessIcon from "@mui/icons-material/BusinessRounded";
import TaskIcon from "@mui/icons-material/TaskAltRounded";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../api";

const features = [
  { icon: <PeopleIcon />, title: "Track every lead", text: "From first contact to qualified, in one place." },
  { icon: <BusinessIcon />, title: "Organise companies", text: "See all contacts linked to each business." },
  { icon: <TaskIcon />, title: "Never miss a follow-up", text: "Assign tasks and stay on top of due dates." },
];

const demoAccounts = [
  { label: "Manager", email: "admin@crm.com", password: "password123" },
  { label: "Salesperson", email: "slivinkumarkrr@gmail.com", password: "12345@Qwerty" },
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const fillDemo = (account) => {
    setForm({ email: account.email, password: account.password });
    setErrors({});
    setApiError("");
  };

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
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        bgcolor: "background.default",
      }}
    >
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          flex: { md: 1.1 },
          display: "flex",
          flexDirection: "column",
          justifyContent: { md: "center" },
          color: "#fff",
          px: { xs: 3, sm: 6, md: 8 },
          pt: { xs: 5, md: 8 },
          pb: { xs: 12, md: 8 },
          background: "linear-gradient(155deg, #0B2B26 0%, #0A5A4A 55%, #0E7C66 100%)",
        }}
      >
        <Box
          sx={{
            position: "absolute", top: -90, right: -90, width: 300, height: 300, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(245,166,35,0.35) 0%, rgba(245,166,35,0) 70%)",
          }}
        />
        <Box
          sx={{
            position: "absolute", bottom: -120, left: -80, width: 340, height: 340, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 70%)",
          }}
        />

        <Box sx={{ position: "relative", maxWidth: 520 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: { xs: 3, md: 7 } }}>
            <Box
              sx={{
                width: 42, height: 42, borderRadius: 2.5, bgcolor: "#F5A623", color: "#0B2B26",
                display: "grid", placeItems: "center", fontWeight: 800, fontSize: 22,
              }}
            >
              M
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: 0.3 }}>
              Mini <span style={{ color: "#F5A623" }}>CRM</span>
            </Typography>
          </Box>

          <Typography sx={{ fontWeight: 800, lineHeight: 1.15, fontSize: { xs: 30, sm: 38, md: 46 }, mb: 2 }}>
            Keep every lead moving.
          </Typography>
          <Typography sx={{ opacity: 0.8, fontSize: { xs: 15, md: 17 }, maxWidth: 440 }}>
            Track leads, companies and follow-up tasks in one simple place.
          </Typography>

          <Box sx={{ display: { xs: "none", md: "flex" }, flexDirection: "column", gap: 3, mt: 7 }}>
            {features.map((item) => (
              <Box key={item.title} sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                <Box
                  sx={{
                    width: 46, height: 46, borderRadius: 3, display: "grid", placeItems: "center",
                    bgcolor: "rgba(255,255,255,0.12)", color: "#F5A623",
                  }}
                >
                  {item.icon}
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 700 }}>{item.title}</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.75 }}>{item.text}</Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "center",
          px: { xs: 2, sm: 4 },
          py: { xs: 0, md: 4 },
          mt: { xs: -8, md: 0 },
          pb: { xs: 4, md: 4 },
          position: "relative",
        }}
      >
        <Paper
          component="form"
          onSubmit={handleSubmit}
          noValidate
          sx={{
            p: { xs: 3, sm: 4 },
            width: "100%",
            maxWidth: 420,
            borderRadius: 4,
            boxShadow: "0 18px 50px rgba(11,43,38,0.16)",
          }}
        >
          <Typography variant="h5" sx={{ mb: 0.5 }}>Welcome back</Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>Log in to your account</Typography>

          {apiError && <Alert severity="error" sx={{ mb: 1 }}>{apiError}</Alert>}

          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            fullWidth
            margin="normal"
            value={form.email}
            onChange={handleChange}
            error={!!errors.email}
            helperText={errors.email}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start"><EmailIcon fontSize="small" /></InputAdornment>
              ),
            }}
          />
          <TextField
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            fullWidth
            margin="normal"
            value={form.password}
            onChange={handleChange}
            error={!!errors.password}
            helperText={errors.password}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start"><LockIcon fontSize="small" /></InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton edge="end" onClick={() => setShowPassword(!showPassword)} aria-label="Show or hide password">
                    {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button type="submit" variant="contained" size="large" fullWidth disabled={submitting} sx={{ mt: 2, py: 1.4 }}>
            {submitting ? "Logging in..." : "Login"}
          </Button>

          <Box sx={{ mt: 3, p: 2, borderRadius: 3, bgcolor: "#F3F8F6", border: "1px dashed #BFD8D0" }}>
            <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>Try a demo account</Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 1 }}>
              {demoAccounts.map((account) => (
                <Chip
                  key={account.email}
                  label={account.label}
                  clickable
                  color="primary"
                  variant="outlined"
                  onClick={() => fillDemo(account)}
                />
              ))}
            </Box>
            {demoAccounts.map((account) => (
              <Typography
                key={account.email}
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", wordBreak: "break-word" }}
              >
                {account.label}: {account.email} / {account.password}
              </Typography>
            ))}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
