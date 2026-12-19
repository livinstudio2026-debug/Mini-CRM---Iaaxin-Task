import { Chip } from "@mui/material";

const colors = {
  New: { bg: "#E3F0FF", fg: "#1B5FB5" },
  Contacted: { bg: "#FFF1D6", fg: "#9A6200" },
  Qualified: { bg: "#DDF5E8", fg: "#17733F" },
  Lost: { bg: "#FDE4E4", fg: "#B3261E" },
  Pending: { bg: "#FFF1D6", fg: "#9A6200" },
  "In Progress": { bg: "#E3F0FF", fg: "#1B5FB5" },
  Completed: { bg: "#DDF5E8", fg: "#17733F" },
};

export default function StatusChip({ status }) {
  const c = colors[status] || { bg: "#eee", fg: "#333" };
  return <Chip label={status} size="small" sx={{ bgcolor: c.bg, color: c.fg, fontWeight: 700 }} />;
}
