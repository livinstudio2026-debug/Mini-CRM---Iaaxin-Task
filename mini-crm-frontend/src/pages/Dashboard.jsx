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
      <Typography variant="h4">Hello, {user.name}</Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Here is where things stand today.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={3}>
        {cards.map((card) => (
          <Grid item xs={12} sm={6} key={card.label}>
            <Paper sx={{ p: 3, display: "flex", alignItems: "center", gap: 3 }}>
              <Box
                sx={{
                  width: 64, height: 64, borderRadius: 3, display: "grid", placeItems: "center",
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
