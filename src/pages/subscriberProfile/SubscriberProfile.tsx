import {
  alpha,
  Box,
  Divider,
  IconButton,
  Paper,
  Stack,
  Tooltip,
} from "@mui/material";
import { useState } from "react";
import { Typography } from "@mui/material";
import { Drawer, Main } from "../../components/buttons/drawer/InnerDrawer";
import { drawerWidth } from "../../utils/constants";
import SvgComponent from "../../components/SvgComponent";
import HeaderBtn from "../../components/header/HeaderBtn";
import SearchInputs from "../../components/SearchInputs";
import { TransitionGroup } from "react-transition-group";
import { useTheme } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useCcsConfig } from "../../hooks/useCcsConfig";
import EmptyPage from "../../components/EmptyPage";
import CommonModal from "../../components/modal/CommonModal";

const SubscriberProfile = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [innerDrawerOpen, setInnerDrawerOpen] = useState(true);
  const [subscriberProfiles, setSubscriberProfiles] = useState([]);
  const [searchProfile, setSearchProfile] = useState("");
  const [activeIndex, setActiveIndex] = useState<{
    name: string;
    index: number;
    subscribers: boolean;
  }>({ name: "", index: 0, subscribers: false });
  const [openAddSubscriber, setOpenAddSubscriber] = useState(false);

  const {
    data: ccsConfig,
    isLoading: ccsLoading,
    isError: ccsError,
    refetch: refetchCcs,
  } = useCcsConfig();

  const toggelDrawer = () => {
    setInnerDrawerOpen((prev) => !prev);
  };

  const handleEditProfile = () => {
    // navigate(`/profiles/edit/${activeIndex.index}`);
  };

  const handleAddSubscriber = () => {
    setOpenAddSubscriber(true);
  };

  const handleCloseModal = () => {
    setOpenAddSubscriber(false);
  };

  return (
    <Box
      sx={{
        display: "flex",
        width: "100%",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <Drawer
        sx={{
          zIndex: innerDrawerOpen ? 1 : 0,
          position: "relative",
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            borderRight: "1px solid transparent",
            borderColor: "divider",
          },
        }}
        variant="persistent"
        anchor="left"
        open={innerDrawerOpen}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            // height: "92%",
            flex: 1,
            backgroundColor: "background.bgColor",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              padding: "16px 24px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "flex-start",
                gap: "12px",
                alignItems: "center",
                position: "relative",
              }}
            >
              <Box
                sx={{
                  padding: "5px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItem: "center",
                  backgroundColor: alpha("#00BCD4", 0.16),
                }}
              >
                <SvgComponent
                  icon="folder"
                  style={{ fill: "#00BCD4", width: "22px", height: "22px" }}
                />
              </Box>
              <Typography
                variant={"h6"}
                sx={{
                  fontWeight: 600,
                  fontFamily: "Montserrat",
                  fontSize: "18px",
                  textTransform: "capitalize",
                }}
              >
                Subscriber Profile
              </Typography>
            </Box>
          </Box>
          <Divider />
          <Box
            sx={{
              position: "relative",
              display: "flex",
              height: "100%",
              flexDirection: "column",
              overflowY: "auto",
            }}
          >
            <Box
              sx={{
                flex: 1,
                display: "flex",
                gap: "8px",
                flexDirection: "column",
                overflowY: "auto",
                padding: "8px",
                alignItems: "center",
                width: "100%",
              }}
            >
              <Paper
                sx={{
                  width: "100%",
                  padding: "4px 8px",
                  borderRadius: "8px",
                }}
              >
                <SearchInputs
                  value={searchProfile}
                  handleSearch={(e: any) => setSearchProfile(e.target.value)}
                  placeholder="Search Profiles"
                  colorBlue
                  onClear={() => setSearchProfile("")}
                />
              </Paper>
              <TransitionGroup
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  alignItems: "center",
                  width: "100%",
                  flex: 1,
                  overflowY: "auto",
                }}
              >
                <Typography
                  sx={{
                    width: "100%",
                    textAlign: "center",
                    padding: "6px",
                  }}
                >
                  No results found
                </Typography>
              </TransitionGroup>
            </Box>
          </Box>
        </Box>
      </Drawer>
      <Main open={innerDrawerOpen}>
        <Box
          sx={{
            flex: 1,
            height: "100%",
            width: "100%",
            backgroundColor: "background.contentBgColor",
            display: "flex",
            flexDirection: "column",
            overflowX: "auto",
            // gap: "6px",
          }}
        >
          <Paper
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "10px 14px",
              borderRadius: 0,
              boxShadow: theme.customShadows.sm,
            }}
          >
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <Tooltip title={innerDrawerOpen ? "close" : "open"}>
                  <IconButton aria-label="open drawer" onClick={toggelDrawer}>
                    {innerDrawerOpen ? (
                      <SvgComponent
                        icon="leftPanelClose"
                        style={{ fill: "currentcolor" }}
                      />
                    ) : (
                      <SvgComponent
                        icon="leftPanelOpen"
                        style={{ fill: "currentcolor" }}
                      />
                    )}
                  </IconButton>
                </Tooltip>
                <Typography
                  variant={"h5"}
                  sx={{
                    fontWeight: 600,
                    fontFamily: "Montserrat",
                    fontSize: "20px",
                    textTransform: "capitalize",
                  }}
                >
                  {activeIndex.name || "No Subscriber Profile"}
                </Typography>
              </Box>
            </Box>
            <HeaderBtn
              title="Edit"
              icon="edit"
              handleOnclick={handleEditProfile}
              buttonProps={{ size: "large" }}
              disabled={!!ccsConfig?.ccsStatus}
            />
          </Paper>
          <Stack sx={{ flex: 1 }}>
            {activeIndex.subscribers === false ? (
              <EmptyPage
                title="No Subscribers Added Yet !!"
                subTitle="You haven’t assigned any subscribers to this profile yet. Add subscribers from the list to begin applying this profile’s rules."
                btnText="Choose subscribers"
                onClickHandle={handleAddSubscriber}
              />
            ) : (
              <Typography>Subscribers Found</Typography>
            )}
          </Stack>
        </Box>
      </Main>
      <CommonModal open={openAddSubscriber} handleClose={handleCloseModal}>
        <Stack sx={{paddingY:1.5,paddingX:2}} gap={1.5}>
          <Stack direction={'row'} sx={{
            alignItems:'center',
            position:'relative'
          }}>
            <Typography variant="h1" sx={{fontSize:"16px",fontWeight:600}}>Select Subscribers</Typography>
            <IconButton sx={{
              position:'absolute',
              right:0
            }}
            onClick={handleCloseModal}
            >
              <SvgComponent icon="close" style={{fill:'currentcolor'}}/>
            </IconButton>
          </Stack>
          <Stack sx={{
            padding:1,
          }}>
            
          </Stack>
        </Stack>
      </CommonModal>
    </Box>
  );
};

export default SubscriberProfile;
