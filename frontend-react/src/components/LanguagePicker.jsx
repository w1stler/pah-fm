import React from 'react';
import { useDispatch } from 'react-redux';
import Flag from 'react-world-flags';
import {
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material';

import {
  useLanguages,
  setLocale,
} from '../utils/translation';
import { setLocale as setLocaleAction } from '../store/slices/ui';

const specialFlags = {
  en: 'GB',
  ku: 'IQ',
};

const getFlagCode = (langCode) => {
  if (langCode in specialFlags) {
    return specialFlags[langCode];
  }

  // not specified explicitly, try to guess
  return langCode.split('_').pop()
    .toUpperCase();
};

const LanguagePicker = () => {
  const languages = useLanguages();
  const dispatch = useDispatch();

  const changeLocale = (code, rtl) => {
    dispatch(setLocaleAction({
      locale: code,
      rtl,
    }));
    setLocale(code);
  };

  return (
    <List>
      {languages.map(({
        code,
        localized_name,
        rtl,
      }) => (
        <ListItem
          key={code}
          disablePadding
        >
          <ListItemButton
            sx={{
              py: 0,
              cursor: 'pointer',
            }}
            onClick={() => changeLocale(code, rtl)}
          >
            <ListItemIcon>
              <Flag
                code={getFlagCode(code)}
                width={30}
                height={45}
              />
            </ListItemIcon>
            <ListItemText>
              {localized_name}
            </ListItemText>
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  );
};

export default LanguagePicker;
