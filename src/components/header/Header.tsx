import { Box,Stack,} from "@mui/material";
import type { MainHeaderProps } from "../../utils/types";

const Header = ({ childrenTop, childrenBottom ,moreChildren}: MainHeaderProps) => {
  return (
    <Stack>
      <Stack direction={"column"} spacing={2}>
      <Box sx={{ flexGrow: 1 }}>
        <Box
          position="sticky"
          sx={{
            top: 0,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {childrenTop}
        </Box>
      </Box>
      <Box sx={{ flexGrow: 1 }}>
        <Box
          position="sticky"
          sx={{
            top: 0,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          {childrenBottom}
        </Box>
      </Box>
    </Stack>
      {moreChildren && (
        <Box
          sx={{ flexGrow: 1,marginTop:'0px' }}
        >
          <Box sx={{
            top: 0,
            display: "flex",
            flexWrap:'wrap',
            overflowX:'hidden',
            gap:'4px',
          }}>
          {moreChildren}
          </Box>
        </Box>
      )}
    </Stack>
    
  );
};

export default Header;
