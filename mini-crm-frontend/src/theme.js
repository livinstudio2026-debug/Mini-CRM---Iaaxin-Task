import { createTheme, responsiveFontSizes } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: { main: "#0E7C66" },
    secondary: { main: "#F5A623" },
    background: { default: "#F3F6F5" },
    text: { primary: "#14302B", secondary: "#5B7570" },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    h4: { fontWeight: 800 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiPaper: {
      styleOverrides: {
        root: ({ ownerState }) => ({
          backgroundImage: "none",
          ...(ownerState.elevation === 1 && { boxShadow: "0 2px 14px rgba(11,43,38,0.06)" }),
        }),
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: { fontWeight: 700, color: "#5B7570", backgroundColor: "#F8FAF9", whiteSpace: "nowrap" },
        root: { borderColor: "#EDF2F0" },
      },
    },
    MuiOutlinedInput: { styleOverrides: { root: { backgroundColor: "#fff" } } },
  },
});

export default responsiveFontSizes(theme);
