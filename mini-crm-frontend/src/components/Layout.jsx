import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  AppBar, Avatar, Box, Button, Drawer, IconButton, List, ListItemButton,
  ListItemIcon, ListItemText, Toolbar, Typography,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/SpaceDashboardRounded";
import PeopleIcon from "@mui/icons-material/PeopleAltRounded";
import BusinessIcon from "@mui/icons-material/BusinessRounded";
import TaskIcon from "@mui/icons-material/TaskAltRounded";
import MenuIcon from "@mui/icons-material/Menu";
import GroupIcon from "@mui/icons-material/GroupsRounded";
import LockIcon from "@mui/icons-material/LockResetRounded";
import LogoutIcon from "@mui/icons-material/LogoutRounded";
import { useAuth } from "../context/AuthContext";
import ChangePassword from "./ChangePassword";

const DRAWER_WIDTH = 240;

const menu = [
  { label: "Dashboard", path: "/", icon: <DashboardIcon /> },
  { label: "Leads", path: "/leads", icon: <PeopleIcon /> },
  { label: "Companies", path: "/companies", icon: <BusinessIcon /> },
  { label: "Tasks", path: "/tasks", icon: <TaskIcon /> },
];

const adminMenu = [{ label: "Team", path: "/team", icon: <GroupIcon /> }];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const items = user.role === "admin" ? [...menu, ...adminMenu] : menu;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const sidebar = (
    <Box sx={{ bgcolor: "#0B2B26", color: "#fff", height: "100%", p: 2 }}>
      <Typography variant="h6" sx={{ px: 1.5, py: 2, fontWeight: 800, letterSpacing: 0.5 }}>
        Mini <span style={{ color: "#F5A623" }}>CRM</span>
      </Typography>

      <List>
        {items.map((item) => (
          <ListItemButton
            key={item.path}
            component={NavLink}
            to={item.path}
            end={item.path === "/"}
            onClick={() => setMobileOpen(false)}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              color: "rgba(255,255,255,0.7)",
              "& .MuiListItemIcon-root": { color: "inherit", minWidth: 40 },
              "&.active": { bgcolor: "#F5A623", color: "#0B2B26" },
              "&:hover": { bgcolor: "rgba(255,255,255,0.08)" },
              "&.active:hover": { bgcolor: "#F5A623" },
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600 }} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: "block", md: "none" }, "& .MuiDrawer-paper": { width: DRAWER_WIDTH, border: 0 } }}
      >
        {sidebar}
      </Drawer>

      <Drawer
        variant="permanent"
        open
        sx={{ display: { xs: "none", md: "block" }, "& .MuiDrawer-paper": { width: DRAWER_WIDTH, border: 0 } }}
      >
        {sidebar}
      </Drawer>

      <Box sx={{ flexGrow: 1, minWidth: 0, ml: { md: `${DRAWER_WIDTH}px` } }}>
        <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: "1px solid #E0E8E6" }}>
          <Toolbar>
            <IconButton sx={{ display: { md: "none" }, mr: 1 }} onClick={() => setMobileOpen(true)}>
              <MenuIcon />
            </IconButton>
            <Box sx={{ flexGrow: 1 }} />
            <Avatar sx={{ bgcolor: "primary.main", width: 34, height: 34, mr: 1.5, fontSize: 15 }}>
              {user.name[0]}
            </Avatar>
            <Box sx={{ mr: 2, lineHeight: 1.2 }}>
              <Typography sx={{ fontWeight: 600 }}>{user.name}</Typography>
              <Typography variant="caption" color="text.secondary">
                {user.role === "admin" ? "Manager" : "Salesperson"}
              </Typography>
            </Box>
            <Button startIcon={<LockIcon />} onClick={() => setPasswordOpen(true)} color="inherit" sx={{ display: { xs: "none", sm: "inline-flex" } }}>
              Password
            </Button>
            <Button startIcon={<LogoutIcon />} onClick={handleLogout} color="inherit">
              Logout
            </Button>
          </Toolbar>
        </AppBar>

        <Box sx={{ p: { xs: 2, md: 4 } }}>{children}</Box>
        <ChangePassword open={passwordOpen} onClose={() => setPasswordOpen(false)} />
      </Box>
    </Box>
  );
}
