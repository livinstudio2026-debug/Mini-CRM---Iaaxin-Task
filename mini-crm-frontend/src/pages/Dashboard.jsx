import { useEffect, useState } from "react";
import { Alert, Box, Grid, Paper, Skeleton, Typography } from "@mui/material";
import PeopleIcon from "@mui/icons-material/PeopleAltRounded";
import VerifiedIcon from "@mui/icons-material/VerifiedRounded";
import EventIcon from "@mui/icons-material/TodayRounded";
import DoneIcon from "@mui/icons-material/TaskAltRounded";
import api, { errorMessage } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard")
      .then((res) => setStats(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  const cards = [
    { label: "Total Leads", value: stats?.totalLeads, icon: <PeopleIcon />, color: "#0E7C66", bg: "#DDF5EE" },
    { label: "Qualified Leads", value: stats?.qualifiedLeads, icon: <VerifiedIcon />, color: "#1B5FB5", bg: "#E3F0FF" },
    { label: "Tasks Due Today", value: stats?.tasksDueToday, icon: <EventIcon />, color: "#9A6200", bg: "#FFF1D6" },
    { label: "Completed Tasks", value: stats?.completedTasks, icon: <DoneIcon />, color: "#17733F", bg: "#DDF5E8" },
  ];

  return (
    <Box>
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          color: "#fff",
          borderRadius: 4,
          p: { xs: 3, md: 4 },
          mb: 4,
          background: "linear-gradient(135deg, #0B2B26 0%, #0E7C66 100%)",
        }}
      >
        <Box
          sx={{
            position: "absolute", top: -60, right: -40, width: 220, height: 220, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(245,166,35,0.4) 0%, rgba(245,166,35,0) 70%)",
          }}
        />
        <Typography variant="h4" sx={{ position: "relative" }}>Hello, {user.name}</Typography>
        <Typography sx={{ position: "relative", opacity: 0.8, mt: 0.5 }}>
          Here is where things stand today.
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={3}>
        {cards.map((card) => (
          <Grid item xs={12} sm={6} key={card.label}>
            <Paper
              sx={{
                p: { xs: 2.5, md: 3 },
                display: "flex",
                alignItems: "center",
                gap: { xs: 2, md: 3 },
                transition: "transform 0.2s, box-shadow 0.2s",
                "&:hover": { transform: "translateY(-3px)", boxShadow: "0 10px 28px rgba(11,43,38,0.1)" },
              }}
            >
              <Box
                sx={{
                  width: { xs: 56, md: 64 }, height: { xs: 56, md: 64 }, borderRadius: 3, display: "grid", placeItems: "center",
                  bgcolor: card.bg, color: card.color, "& svg": { fontSize: 32 },
                }}
              >
                {card.icon}
              </Box>
              <Box>
                <Typography color="text.secondary" sx={{ fontWeight: 600 }}>
                  {card.label}
                </Typography>
                {card.value === undefined ? (
                  <Skeleton width={60} height={52} />
                ) : (
                  <Typography variant="h3" sx={{ fontWeight: 800 }}>
                    {card.value}
                  </Typography>
                )}
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
