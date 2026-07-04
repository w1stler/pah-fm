import { useMemo } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

import {
  Box,
  Button,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useTheme } from '@mui/material/styles';

import {
  useDispatch,
  useSelector,
} from 'react-redux';
import LanguagePicker from './LanguagePicker';
import routes, { routeKeys } from '../routes';
import useT from '../utils/translation';
import logo from '../assets/logo_codeforpoznan.svg';
import { logout } from '../store/slices/auth';
import {
  currentUserUsernameSelector,
  isAuthenticatedSelector,
} from '../store/selectors/auth';
import { ROUTES_VISIBILITY } from '../utils/constants';

const drawerPaperSx = theme => ({
  color: theme.palette.sidebar.fg,
  background: theme.palette.sidebar.bg,
  height: '100vh',
  minWidth: 250,
  p: 2,
});

const closeButtonSx = theme => ({
  color: theme.palette.sidebar.fg,
});

const linkSx = theme => ({
  color: theme.palette.sidebar.fg,
  textDecoration: 'none',
});

const codeForPoznanSx = {
  py: 2,
};

const logoutButtonSx = theme => ({
  color: theme.palette.sidebar.fg,
  textTransform: 'none',
});

const Sidebar = ({
  open,
  onClose,
}) => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isAuthenticated = useSelector(isAuthenticatedSelector);
  const username = useSelector(currentUserUsernameSelector);
  const translations = {
    // keys are taken from routes.js::routes[].key
    [routeKeys.HOME]: useT('Home page'),
    [routeKeys.LOGIN]: useT('Log in'),
    [routeKeys.DRIVE]: useT('Add new drive'),
    [routeKeys.DRIVES]: useT('Drives'),
  };

  const links = useMemo(
    () => routes.filter(({ exact }) => exact)
      .filter(({ visibility }) => (visibility === ROUTES_VISIBILITY.ALWAYS ||
      (isAuthenticated ?
        visibility === ROUTES_VISIBILITY.AUTHENTICATED :
        visibility === ROUTES_VISIBILITY.GUEST)
      )),
    [
      routes,
      isAuthenticated,
    ]
  );

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: drawerPaperSx,
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexWrap: 'nowrap',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'nowrap',
            justifyContent: 'flex-end',
          }}
        >
          <IconButton
            color="primary"
            component="button"
            sx={closeButtonSx}
            onClick={onClose}
          >
            <CloseIcon fontSize="large" />
          </IconButton>
        </Box>
        <List>
          {links.map(r => (
            <Link
              key={r.key}
              to={r.path}
              style={linkSx(theme)}
              onClick={onClose}
            >
              <ListItem>
                <ListItemText>
                  {translations[r.key]}
                </ListItemText>
              </ListItem>
            </Link>
          ))}
        </List>
        <Divider />
        <LanguagePicker />
        <Divider />
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'nowrap',
            justifyContent: 'center',
            ...codeForPoznanSx,
          }}
        >
          <a
            href="https://codeforpoznan.pl"
            target="_blank"
            rel="noreferrer"
          >
            <img
              alt="CodeForPoznan logo"
              src={logo}
              width={80}
            />
          </a>
        </Box>
      </Box>
      <Divider />
      {isAuthenticated && (
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            mt: 2,
          }}
        >
          <Button
            sx={logoutButtonSx}
            onClick={() => {
              dispatch(logout());
              onClose();
            }}
            disableRipple
          >
            <Typography>Logout</Typography>
          </Button>
          <Typography>{username}</Typography>
        </Box>
      )}
    </Drawer>
  );
};

Sidebar.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default Sidebar;
