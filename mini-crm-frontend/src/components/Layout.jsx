import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  AppBar, Avatar, Box, Button, ButtonBase, Divider, Drawer, IconButton, List, ListItemButton,
  ListItemIcon, ListItemText, Menu, MenuItem, Toolbar, Typography,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/SpaceDashboardRounded";
import PeopleIcon from "@mui/icons-material/PeopleAltRounded";
import BusinessIcon from "@mui/icons-material/BusinessRounded";
import TaskIcon from "@mui/icons-material/TaskAltRounded";
import GroupIcon from "@mui/icons-material/GroupsRounded";
import LockIcon from "@mui/icons-material/LockResetRounded";
import MenuIcon from "@mui/icons-material/Menu";
import ExpandMoreIcon from "@mui/icons-material/ExpandMoreRounded";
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
  const [anchorEl, setAnchorEl] = useState(null);
  const items = user.role === "admin" ? [...menu, ...adminMenu] : menu;
  const roleLabel = user.role === "admin" ? "Manager" : "Salesperson";

  const handleLogout = () => {
    setAnchorEl(null);
    logout();
    navigate("/login");
  };

  const openPassword = () => {
    setAnchorEl(null);
    setPasswordOpen(true);
  };

  const sidebar = (
    <Box sx={{ bgcolor: "#0B2B26", color: "#fff", height: "100%", p: 2, display: "flex", flexDirection: "column" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, px: 1.5, py: 2, mb: 1 }}>
        <Box
          sx={{
            width: 34, height: 34, borderRadius: 2, bgcolor: "#F5A623", color: "#0B2B26",
            display: "grid", placeItems: "center", fontWeight: 800,
          }}
        >
          M
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: 0.3 }}>
          Mini <span style={{ color: "#F5A623" }}>CRM</span>
        </Typography>
      </Box>

      <List sx={{ flexGrow: 1 }}>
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
              py: 1.1,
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

      <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: "rgba(255,255,255,0.07)", display: "flex", alignItems: "center", gap: 1.5 }}>
        <Avatar sx={{ bgcolor: "#F5A623", color: "#0B2B26", width: 36, height: 36, fontWeight: 700 }}>
          {user.name[0]}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: 600, fontSize: 14 }}>{user.name}</Typography>
          <Typography variant="caption" sx={{ opacity: 0.7 }}>{roleLabel}</Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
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
        <AppBar
          position="sticky"
          color="inherit"
          elevation={0}
          sx={{ borderBottom: "1px solid #E0E8E6", bgcolor: "rgba(255,255,255,0.92)", backdropFilter: "blur(8px)" }}
        >
          <Toolbar sx={{ gap: 1 }}>
            <IconButton sx={{ display: { md: "none" } }} onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <MenuIcon />
            </IconButton>
            <Typography sx={{ display: { xs: "block", md: "none" }, fontWeight: 800 }}>
              Mini <span style={{ color: "#F5A623" }}>CRM</span>
            </Typography>
            <Box sx={{ flexGrow: 1 }} />

            <ButtonBase
              onClick={(e) => setAnchorEl(e.currentTarget)}
              sx={{ gap: 1.25, p: 0.75, pr: { sm: 1.5 }, borderRadius: 3, "&:hover": { bgcolor: "action.hover" } }}
            >
              <Avatar sx={{ bgcolor: "primary.main", width: 34, height: 34, fontSize: 15 }}>{user.name[0]}</Avatar>
              <Box sx={{ display: { xs: "none", sm: "block" }, textAlign: "left", lineHeight: 1.2 }}>
                <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{user.name}</Typography>
                <Typography variant="caption" color="text.secondary">{roleLabel}</Typography>
              </Box>
              <ExpandMoreIcon sx={{ color: "text.secondary", display: { xs: "none", sm: "block" } }} />
            </ButtonBase>

            <Button
              startIcon={<LogoutIcon />}
              onClick={handleLogout}
              color="inherit"
              sx={{ display: { xs: "none", sm: "inline-flex" } }}
            >
              Logout
            </Button>
            <IconButton onClick={handleLogout} aria-label="Logout" sx={{ display: { xs: "inline-flex", sm: "none" } }}>
              <LogoutIcon />
            </IconButton>

            <Menu anchorEl={anchorEl} open={!!anchorEl} onClose={() => setAnchorEl(null)}>
              <Box sx={{ px: 2, py: 1, minWidth: 200 }}>
                <Typography sx={{ fontWeight: 700 }}>{user.name}</Typography>
                <Typography variant="caption" color="text.secondary">{user.email}</Typography>
              </Box>
              <Divider />
              <MenuItem onClick={openPassword}>
                <ListItemIcon><LockIcon fontSize="small" /></ListItemIcon>
                Change password
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>{children}</Box>
        <ChangePassword open={passwordOpen} onClose={() => setPasswordOpen(false)} />
      </Box>
    </Box>
  );
}
