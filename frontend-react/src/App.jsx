import React, {
  useState,
  useLayoutEffect,
} from 'react';
import {
  useSelector,
} from 'react-redux';
import {
  BrowserRouter,
  Link as RouterLink,
} from 'react-router-dom';
import CssBaseline from '@mui/material/CssBaseline';
import {
  Box,
  IconButton,
  Link,
} from '@mui/material';
import { MenuOpen } from '@mui/icons-material';
import {
  createTheme,
  ThemeProvider,
} from '@mui/material/styles';

import themeObject from './theme';
import routes, { renderRoutes } from './routes';
import { getDirectionSelector } from './store/selectors/ui';
import { DIRECTIONS } from './utils/constants';
import Sidebar from './components/Sidebar';
import logo from './assets/logo_pah_en.svg';

const ltrTheme = createTheme({
  ...themeObject,
  direction: DIRECTIONS.LTR,
});
const rtlTheme = createTheme({
  ...themeObject,
  direction: DIRECTIONS.RTL,
});

const rootSx = {
  minWidth: 191,
  p: 2,
};

const contentSx = {
  py: 2,
};

const App = () => {
  const isRtl = useSelector(getDirectionSelector);
  const [
    open,
    setOpen,
  ] = useState(false);

  useLayoutEffect(() => {
    document.body.setAttribute('dir', isRtl ? DIRECTIONS.RTL : DIRECTIONS.LTR);
  }, [isRtl]);

  return (
    <ThemeProvider theme={isRtl ? rtlTheme : ltrTheme}>
      <CssBaseline />
      <BrowserRouter>
        <Box
          sx={rootSx}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              flexWrap: 'nowrap',
            }}
          >
            <Box
              flex={1}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'nowrap',
                  alignItems: 'flex-start',
                  justifyContent: 'flex-start',
                }}
              >
                <Link
                  component={RouterLink}
                  to="/"
                >
                  <img
                    alt="PAH logo"
                    width={200}
                    src={logo}
                  />
                </Link>
              </Box>
            </Box>
            <Box
              flex={1}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'nowrap',
                  alignItems: 'flex-start',
                  justifyContent: 'flex-end',
                }}
              >
                <IconButton
                  color="primary"
                  component="button"
                  onClick={() => setOpen(true)}
                >
                  <MenuOpen fontSize="large" />
                </IconButton>
              </Box>
            </Box>
          </Box>
          <Box
            sx={contentSx}
          >
            {renderRoutes(routes)}
            <Sidebar
              open={open}
              onClose={() => setOpen(false)}
            />
          </Box>
        </Box>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
