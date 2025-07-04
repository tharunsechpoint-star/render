import React, { useState } from "react";
import { Box, Paper, Stack, Typography, useTheme } from "@mui/material";
import HeaderBtn from "../../components/header/HeaderBtn";
import PanelItem from "../../components/PanelItem";
import AccordianTab from "../../components/AccordiaonTab";
import type { SxProps } from "@mui/material";
import DotComponent from "../../components/DotComponent";
import SearchInputs from "../../components/SearchInputs";

const SectionPanel = ({
  title,
  LeftChild,
  RightChild,
  searchValue,
  handleSearch,
  onClear,
}: {
  title: string;
  LeftChild: React.ReactNode;
  RightChild: React.ReactNode;
  searchValue: string;
  handleSearch: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
}) => {
  const theme = useTheme();
  return (
    <Stack flex={1} gap={"4px"}>
      <Box
        sx={{
          width: "100%",
          backgroundColor: theme.palette.background.paper,
          borderRadius: "8px 8px 0px 0px",
          boxShadow: theme.customShadows.md,
          padding: 2,
        }}
      >
        <Stack alignItems={"center"} gap={1} direction={"row"}>
          <DotComponent />
          <Typography variant="h1" sx={{ fontSize: "15px", fontWeight: 600 }}>
            {title}
          </Typography>
        </Stack>
      </Box>
      <Box
        sx={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "10px",
        }}
      >
        <Stack
          flex={1}
          sx={{
            backgroundColor: "background.bgColor",
            borderRadius: "0px 0px 8px 8px",
            border: `5px solid ${theme.palette.background.paper}`,
          }}
          gap={"4px"}
        >
          <Paper sx={{ padding: "4px 16px" }}>
            <SearchInputs
              placeholder="Search"
              value={searchValue}
              handleSearch={handleSearch}
              colorBlue={true}
              onClear={onClear}
            />
          </Paper>
          <Stack flex={1}>{LeftChild}</Stack>
        </Stack>
        <Stack
          flex={1}
          sx={{
            backgroundColor: "background.bgColor",
            borderRadius: "0px 0px 8px 8px",
            border: `5px solid ${theme.palette.background.paper}`,
          }}
        >
          {RightChild}
        </Stack>
      </Box>
    </Stack>
  );
};

const CreateOrEditSubcriberAppGroupRateLimit = () => {
  const theme = useTheme();
  const [value, setValue] = useState<number>(0);
  const [searchSubscriber, setSearchSubscriber] = useState<string>("");
  const [searchAppGroup, setSearchAppGroup] = useState<string>("");
  const [searchRatePlan, setSearchRatePlan] = useState<string>("");
  const tabsArr = [
    { label: "Subscriber List", value: 0, selectCount: 0 },
    {
      label: "App Groups",
      value: 1,
      selectCount: 0,
    },
    {
      label: "Rate Plan",
      value: 2,
      selectCount: 0,
    },
  ];
  const handleSubmit = () => {};

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const handleNext = () => {
    setValue((prev) => (prev < tabsArr.length - 1 ? prev + 1 : prev));
  };
  const handleBack = () => {
    setValue((prev) => (prev > 0 ? prev - 1 : prev));
  };

  const commonStyling: SxProps = {
    backgroundColor: "background.contentBgColor",
    width: "100%",
    padding: "8px",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  };
  return (
    <Stack sx={{ flex: 1, backgroundColor: "background.contentBgColor" }}>
      <Box
        sx={{
          position: "absolute",
          top: 0,
          right: 0,
          display: "flex",
          padding: "10px 24px",
          gap: 1,
        }}
      >
        <HeaderBtn title="save" icon="save" handleOnclick={handleSubmit} />
      </Box>
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          flex: 1,
        }}
      >
        <Box
          sx={{
            width: "100%",
            padding: "10px 24px 0px 24px",
          }}
        >
          <AccordianTab
            value={value}
            handleTabChange={handleTabChange}
            tabs={tabsArr}
            color="primary.main"
          />
        </Box>
        <Box
          sx={{
            flex: 1,
            width: "100%",
            padding: "0px 12px 10px 12px",
            height: "100%",
          }}
        >
          <Box
            sx={{
              padding: "12px",
              backgroundColor: `${theme.palette.background.paper}`,
              borderRadius: "8px",
              width: "100%",
              height: "100%",
            }}
          >
            <PanelItem index={0} value={value}>
              <Box sx={commonStyling}>
                <SectionPanel
                  title="Select Subscriber"
                  searchValue={searchSubscriber}
                  handleSearch={(e) => setSearchSubscriber(e.target.value)}
                  onClear={() => setSearchSubscriber("")}
                  LeftChild={<Box></Box>}
                  RightChild={<Box></Box>}
                />
                <Box
                  sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}
                >
                  <HeaderBtn
                    title="Next"
                    buttonProps={{
                      variant: "outlined",
                      size: "medium",
                    }}
                    icon="arrowRight"
                    handleOnclick={handleNext}
                  />
                </Box>
              </Box>
            </PanelItem>
            <PanelItem value={value} index={1}>
              <Box sx={commonStyling}>
                <SectionPanel
                  title="Select Application Group"
                  searchValue={searchAppGroup}
                  handleSearch={(e) => setSearchAppGroup(e.target.value)}
                  onClear={() => setSearchAppGroup("")}
                  LeftChild={<Box></Box>}
                  RightChild={<Box></Box>}
                />
                <Box
                  sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}
                >
                  <HeaderBtn
                    title="Back"
                    buttonProps={{
                      variant: "outlined",
                      size: "medium",
                    }}
                    icon="arrowLeft"
                    handleOnclick={handleBack}
                  />
                  <HeaderBtn
                    title="Next"
                    buttonProps={{
                      variant: "outlined",
                      size: "medium",
                    }}
                    icon="arrowRight"
                    handleOnclick={handleNext}
                  />
                </Box>
              </Box>
            </PanelItem>
            <PanelItem value={value} index={2}>
              <Box sx={commonStyling}>
                <SectionPanel
                  title="Select Basic Plan"
                  searchValue={searchRatePlan}
                  handleSearch={(e) => setSearchRatePlan(e.target.value)}
                  onClear={() => setSearchRatePlan("")}
                  LeftChild={<Box></Box>}
                  RightChild={<Box></Box>}
                />
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 1,
                  }}
                >
                  <HeaderBtn
                    title="Back"
                    buttonProps={{
                      variant: "outlined",
                      size: "medium",
                    }}
                    icon="arrowLeft"
                    handleOnclick={handleBack}
                  />
                </Box>
              </Box>
            </PanelItem>
          </Box>
        </Box>
      </Box>
    </Stack>
  );
};

export default CreateOrEditSubcriberAppGroupRateLimit;
