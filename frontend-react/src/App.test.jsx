import React from 'react';
import {
  render,
  screen,
} from '@testing-library/react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import App from './App';
import {
  store,
  persistor,
} from './store';

test('renders PAH logo', () => {
  render(
    <Provider store={store}>
      <PersistGate
        loading={null}
        persistor={persistor}
      >
        <App />
      </PersistGate>
    </Provider>
  );
  const logo = screen.getByAltText(/PAH logo/i);

  expect(logo).toBeInTheDocument();
});
