import { Typography } from "@mui/material";

type Props = {
  title: string;
};

const HeaderTitle = ({ title }: Props) => {
  return (
    <Typography variant="h1" sx={{ flexGrow: 1, fontWeight: "600" }}>
      {title}
    </Typography>
  );
};

export default HeaderTitle;
