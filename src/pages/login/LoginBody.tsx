import {
  Box,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  OutlinedInput,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import React, { useState, useRef, useEffect } from "react";
import { useToast } from "../../components/snackBar/SnackBarComponent";
import BubblyButton from "./BubblyButton";
import SvgComponent from "../../components/SvgComponent";
import { useNavigate } from "react-router-dom";

interface LoginPayload {
  username: string;
  password: string;
}

const LoginBody = () => {
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState({ username: "", password: "" });
  const theme = useTheme();
  const navigate = useNavigate();
  const containerRef = useRef(null);

  // const mutation = useMutation({
  //   mutationFn: (payload: LoginPayload) => loginUser(payload),
  //   onSuccess: (data: any) => {
  //     if (data.msg === "success") {
  //       sessionStorage.setItem("token", "yes");
  //       sessionStorage.setItem("content", JSON.stringify(data.result.content));
  //       showToast("Login successful!", "success", 3000);
  //       navigate({ to: "/dashboard", replace: true });
  //     } else {
  //       showToast(data.result || "Login failed", "error", 3000);
  //     }
  //   },
  //   onError: () => {
  //     showToast("Something went wrong", "error", 3000);
  //   },
  // });

  useEffect(() => {
    if (sessionStorage.getItem("token"))
      navigate("/url-file-upload", { replace: true });
  }, []);

  const handleSubmit = () => {
    if (!username || !password) {
      setError({
        username: !username ? "Username is required" : "",
        password: !password ? "Password is required" : "",
      });
      return;
    }
    sessionStorage.setItem("token", "yes");
    sessionStorage.setItem("content", "yes");
    // showToast("Login successful!", "success", 3000);
    navigate("/url-file-upload", { replace: true });
    // mutation.mutate({ username, password });
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <React.Fragment>
      {/* {submitting && (
              <Backdrop
                sx={{
                  color: "#fff",
                  zIndex: (theme: Theme) => theme.zIndex.drawer + 1,
                }}
                open={submitting}
                onClick={handleClose}
              >
                <CircularProgress color="inherit" />
              </Backdrop>
            )} */}
      <Box
        ref={containerRef}
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          background: "linear-gradient(0deg, 0%,  100%)",
          zIndex: 100,
        }}
      >
        <Box
          sx={{
            padding: "48px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255, 255, 255, 0.80)",
            borderRadius: "8px",
            boxShadow: theme.customShadows.lg,
          }}
        >
          <Stack
            direction={"column"}
            justifyContent={"center"}
            alignItems={"center"}
            sx={{ zIndex: 1, gap: "24px" }}
          >
            <img
              src={"/sechpoint_logo.png"}
              alt=""
              width={"100px"}
              height={"fit-content"}
              style={{
                objectFit: "contain",
                transform: "scale(2.6)",
              }}
            />
            <Stack
              direction={"column"}
              justifyContent={"center"}
              sx={{ textAlign: "center" }}
              spacing={"48px"}
            >
              <Stack direction={"column"} spacing={"12px"}>
                <Typography
                  variant="h1"
                  sx={{
                    fontSize: "30px",
                    fontWeight: "600",
                    fontFamily: "Montserrat",
                    lineHeight: "38px",
                    color: "rgba(0, 0, 0, 0.87)",
                  }}
                >
                  Log in to AIG
                </Typography>
                <Typography
                  sx={{
                    color: "#212121",
                    fontSize: "16px",
                    fontWeight: "400",
                  }}
                >
                  Welcome back! Please enter your details.
                </Typography>
              </Stack>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-start",
                  gap: "32px",
                  textAlign: "left",
                  marginY: "32px",
                }}
              >
                <Stack spacing={"16px"}>
                  <FormControl
                    sx={{ width: "100%" }}
                    variant="outlined"
                    error={!!error.username}
                  >
                    <Box
                      sx={{
                        boxShadow: "none",
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                      }}
                    >
                      {/* <InputLabel htmlFor="outlined-adornment-Username">
                        UserName
                      </InputLabel> */}
                      <label
                        style={{
                          color: "#344054",
                          fontSize: "14px",
                          fontWeight: "500",
                          lineHeight: "20px",
                        }}
                        htmlFor="outlined-adornment-Username"
                      >
                        Username
                      </label>
                      <OutlinedInput
                        required
                        autoComplete="off"
                        fullWidth
                        autoFocus={true}
                        id="outlined-adornment-Username"
                        type={"text"}
                        placeholder="Enter your username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        // onKeyPress={handleKeyPress}
                        sx={{
                          color: "#344054",
                          backgroundColor: "#fff",
                          borderRadius: "8px",
                          border: "1px solid #d0d5dd",
                          boxShadow: "0px 1px 2px 0px rgba(16, 24, 40, 0.05)",
                          "& .MuiOutlinedInput-input": {
                            padding: "10px 14px",
                          },
                        }}
                        endAdornment={
                          <InputAdornment position="start">
                            <SvgComponent
                              icon="user"
                              style={{ fill: "currentcolor" }}
                            />
                          </InputAdornment>
                        }
                      />
                    </Box>
                    <FormHelperText
                      id="outlined-weight-helper-text"
                      sx={{
                        color: "#344054",
                      }}
                    >
                      {error.username}
                    </FormHelperText>
                  </FormControl>
                  <FormControl
                    sx={{ width: "100%" }}
                    variant="outlined"
                    error={!!error.password}
                  >
                    <Box
                      sx={{
                        boxShadow: "none",
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                      }}
                    >
                      <label
                        style={{
                          color: "#344054",
                          fontSize: "14px",
                          fontWeight: "500",
                          lineHeight: "20px",
                        }}
                        htmlFor="outlined-adornment-password"
                      >
                        Password
                      </label>
                      <OutlinedInput
                        fullWidth
                        required
                        autoComplete="off"
                        id="outlined-adornment-password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        placeholder="Enter your password"
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyPress={handleKeyPress}
                        sx={{
                          color: "#344054",
                          border: "1px solid #d0d5dd",
                          backgroundColor: "#fff",
                          borderRadius: "8px",
                          boxShadow: "0px 1px 2px 0px rgba(16, 24, 40, 0.05)",
                          "& .MuiOutlinedInput-input": {
                            padding: "10px 14px",
                          },
                        }}
                        endAdornment={
                          <InputAdornment position="start">
                            <IconButton
                              aria-label="toggle password visibility"
                              onClick={() => setShowPassword(!showPassword)}
                              edge="end"
                            >
                              {showPassword ? (
                                <SvgComponent
                                  icon={"visiblityOff"}
                                  style={{ fill: "currentcolor" }}
                                />
                              ) : (
                                <SvgComponent
                                  icon={"visibility"}
                                  style={{ fill: "currentcolor" }}
                                />
                              )}
                            </IconButton>
                          </InputAdornment>
                        }
                        //   label="Password"
                      />
                    </Box>
                    <FormHelperText
                      id="outlined-password-helper-text"
                      sx={{
                        color: "#344054",
                      }}
                    >
                      {error.password}
                    </FormHelperText>
                  </FormControl>
                </Stack>
                <BubblyButton
                  // disabled={mutation.isPending}
                  onClick={handleSubmit}
                  sx={{
                    marginTop: "16px",
                    color: "#fff",
                    "&.Mui-disabled": {
                      backgroundColor: "rgba(0, 0, 0, 0.12)",
                      color: "#fff",
                    },
                  }}
                >
                  SIGN IN
                </BubblyButton>
              </Box>
            </Stack>
          </Stack>
        </Box>
      </Box>
    </React.Fragment>
  );
};

export default LoginBody;
