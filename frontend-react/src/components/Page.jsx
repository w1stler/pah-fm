import PropTypes from 'prop-types';
import {
  Box,
  Container,
} from '@mui/material';

const Page = ({
  children,
}) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-start',
      alignItems: 'center',
    }}
  >
    <Container maxWidth="sm">
      {children}
    </Container>
  </Box>
);

Page.propTypes = {
  children: PropTypes.node.isRequired,
};

export default Page;
