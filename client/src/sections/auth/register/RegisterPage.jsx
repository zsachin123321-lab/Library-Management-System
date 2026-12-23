
import { Helmet } from "react-helmet-async";
import { styled } from "@mui/material/styles";
import axios from "axios";
import toast from "react-hot-toast";
import { Container, Typography, TextField, Button } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";

import Logo from "../../../components/logo";

const StyledRoot = styled("div")(({ theme }) => ({
  [theme.breakpoints.up("md")]: {
    display: "flex"
  }
}));

const StyledContent = styled("div")(({ theme }) => ({
  maxWidth: 480,
  margin: "auto",
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  flexDirection: "column",
  padding: theme.spacing(12, 0)
}));

export default function RegisterPage() {
  const navigate = useNavigate();

  const registerUser = async (event) => {
    event.preventDefault();

    const form = event.currentTarget;

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;

    if (!name || !email || !password) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:8081/api/auth/register",
        { name, email, password }
      );

      if (response.status === 201) {
        toast.success("Registration successful! Please log in.");
        navigate("/login");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Registration failed"
      );
      console.log(error);
    }
  };

  return (
    <>
      <Helmet>
        <title>Register | Library</title>
      </Helmet>

      <StyledRoot>
        <Logo
          sx={{
            position: "fixed",
            top: { xs: 16, sm: 24, md: 40 },
            left: { xs: 16, sm: 24, md: 40 }
          }}
        />

        <Container maxWidth="sm">
          <StyledContent>
            <Typography variant="h4" textAlign="center" gutterBottom>
              Library System
            </Typography>

            <Typography variant="h3" textAlign="center" gutterBottom>
              Create Account
            </Typography>

            <form onSubmit={registerUser}>
              <TextField
                fullWidth
                name="name"
                label="Full Name"
                margin="normal"
                required
              />

              <TextField
                fullWidth
                name="email"
                label="Email Address"
                type="email"
                margin="normal"
                required
              />

              <TextField
                fullWidth
                name="password"
                label="Password"
                type="password"
                margin="normal"
                required
              />

              <Button
                fullWidth
                size="large"
                type="submit"
                variant="contained"
                sx={{ mt: 3 }}
              >
                Register
              </Button>
            </form>

            <Typography textAlign="center" sx={{ mt: 3 }}>
              Already have an account?{" "}
              <Link to="/login">Sign in</Link>
            </Typography>
          </StyledContent>
        </Container>
      </StyledRoot>
    </>
  );
}
