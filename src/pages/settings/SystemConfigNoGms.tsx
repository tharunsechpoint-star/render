import { Box, Link, Typography } from "@mui/material";
import { TypoField } from "./SettingsView";
import { useNavigate } from "react-router-dom";
import type { ccsConfig } from "./settingsInterface";
import SvgComponent from "../../components/SvgComponent";
interface SystemConfigNoGmsProps {
    ccsConfig: ccsConfig | undefined;
}


function SystemConfigNoGms({ ccsConfig }: SystemConfigNoGmsProps) {
    const navigate = useNavigate();

    const handleRedirect = () => {
        navigate('/interfaces/physical');
    };
    return (
        <Box
            sx={{
                backgroundColor: "background.paper",
                boxShadow: 2,
                borderRadius: "8px",
                marginBottom: 2,
                padding: 2,
                minWidth: 500,
            }}
        >
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <SvgComponent
                        icon="tableRows"
                        style={{ fill: "currentcolor" }}
                    />
                    <Typography
                        variant="h1"
                        sx={{
                            fontSize: "16px",
                            fontWeight: 600,
                            lineHeight: "30px",
                        }}
                    >
                        System Configuration
                    </Typography>
                </Box>
                <Link
                    component="button"
                    variant="body2"
                    underline="always"
                    onClick={handleRedirect}
                    sx={{ fontWeight: 600, cursor: "pointer" }}
                >
                    Configure Interface IPs
                </Link>
            </Box>
            <Box sx={{ display: "flex", gap: 4, marginTop: 2 }}>
                {/* GMS Configuration box */}
                <Box
                    sx={{
                        flex: 1,
                        border: "1px solid #EAECF0",
                        padding: 2,
                        borderRadius: "8px",
                        background: "#f7f8fa",
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            padding: "8px 0px",
                        }}
                    >
                        <SvgComponent
                            icon={"manufacturing"}
                            style={{ fill: "currentcolor" }}
                        />
                        <Typography
                            sx={{
                                fontSize: "16px",
                                fontWeight: 600,
                                lineHeight: "30px",
                                color: "#464646",
                            }}
                        >
                            CCS Configuration
                        </Typography>
                    </Box>
                    <Box
                        sx={{
                            background: "#edeef2",
                            padding: "16px",
                            borderRadius: "8px",
                            color: "#A0A2B2",
                            textAlign: "center",
                        }}
                    >
                        Not Connected
                    </Box>
                </Box>
                {/* AIG Configuration box */}
                <Box
                    sx={{
                        flex: 2,
                        border: "1px solid #EAECF0",
                        padding: 2,
                        borderRadius: "8px",
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            padding: "8px 0px",
                        }}
                    >
                        <SvgComponent
                            icon={"manufacturing"}
                            style={{ fill: "currentcolor" }}
                        />
                        <Typography
                            sx={{
                                fontSize: "16px",
                                fontWeight: 600,
                                lineHeight: "30px",
                                color: "#464646",
                            }}
                        >
                            AIG Configuration
                        </Typography>
                    </Box>
                    <Box sx={{ display: "flex", gap: 2 }}>
                        <Box sx={{ flex: 1 }}>
                            <TypoField
                                title="Management IP-1"
                                value={ccsConfig?.mgmtIpFirst ?? "none"}
                            />
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <TypoField
                                title="Management IP-2"
                                value={ccsConfig?.mgmtIpSecond ?? "none"}
                            />
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default SystemConfigNoGms;
