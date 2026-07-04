import {
  createAction,
  createSlice,
  createAsyncThunk,
} from '@reduxjs/toolkit';

import { REQUEST_STATUSES } from '../../utils/constants';
import request from '../../utils/request';

const initialState = {
  list: {
    data: [],
    status: REQUEST_STATUSES.IDLE,
    errors: null,
  },
  unsynced: {
    data: [],
    status: REQUEST_STATUSES.IDLE,
    errors: null,
  },
  incorrect: {
    data: [],
  },
  addDrive: {
    status: REQUEST_STATUSES.IDLE,
    errors: null,
  },
};

const PREFIX = 'drives';
const ADD_ITEM = 'add item';
const GET_LIST = 'get list';
const QUEUE_DRIVE = `${PREFIX}/queue drive`;
const SYNC_DRIVE_SUCCESS = `${PREFIX}/sync drive success`;
const SYNC_DRIVE_FAILURE = `${PREFIX}/sync drive failure`;

const queueDrive = createAction(QUEUE_DRIVE);
const syncDriveSuccess = createAction(SYNC_DRIVE_SUCCESS);
const syncDriveFailure = createAction(SYNC_DRIVE_FAILURE);

const canSync = () => (
  typeof navigator === 'undefined' || navigator.onLine
);

const getUnsyncedDrives = drives => drives.unsynced?.data || [];

const ensureQueueState = (state) => {
  if (!state.unsynced) {
    state.unsynced = {
      data: [],
      status: REQUEST_STATUSES.IDLE,
      errors: null,
    };
  }

  if (!state.incorrect) {
    state.incorrect = {
      data: [],
    };
  }
};

export const getDrives = createAsyncThunk(
  `${PREFIX}/${GET_LIST}`,
  async (_, {
    rejectWithValue,
  }) => {
    try {
      const response = await request.get('/drives');

      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const syncDrives = () => async (dispatch, getState) => {
  const {
    drives,
    auth,
  } = getState();
  const queuedDrives = getUnsyncedDrives(drives);

  if (!queuedDrives.length) {
    if (auth.isAuthenticated) {
      dispatch(getDrives());
    }

    return;
  }

  if (!auth.isAuthenticated || !canSync()) {
    return;
  }

  const drive = queuedDrives[0];
  const { timestamp } = drive;

  try {
    await request.post('/drives', drive);
    dispatch(syncDriveSuccess(timestamp));
    dispatch(syncDrives());
  } catch (error) {
    const status = error.response?.status;

    if (status === 409) {
      dispatch(syncDriveSuccess(timestamp));
      dispatch(syncDrives());

      return;
    }

    if ([
      400,
      403,
      500,
    ].includes(status)) {
      dispatch(syncDriveFailure(timestamp));
      dispatch(syncDrives());

      return;
    }

    setTimeout(() => dispatch(syncDrives()), 60000);
  }
};

export const addDrive = createAsyncThunk(
  `${PREFIX}/${ADD_ITEM}`,
  async (payload, { dispatch }) => {
    dispatch(queueDrive(payload));
    dispatch(syncDrives());

    return payload;
  }
);

const drivesSlice = createSlice({
  name: PREFIX,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(queueDrive, (state, { payload }) => {
      ensureQueueState(state);
      state.unsynced.data = [
        ...state.unsynced.data,
        { ...payload },
      ];
    });
    builder.addCase(syncDriveSuccess, (state, { payload }) => {
      ensureQueueState(state);
      state.unsynced.data = state.unsynced.data
        .filter(drive => drive.timestamp !== payload);
    });
    builder.addCase(syncDriveFailure, (state, { payload }) => {
      ensureQueueState(state);
      const failedDrive = state.unsynced.data
        .find(drive => drive.timestamp === payload);

      if (failedDrive) {
        state.incorrect.data = [
          ...state.incorrect.data,
          failedDrive,
        ];
      }

      state.unsynced.data = state.unsynced.data
        .filter(drive => drive.timestamp !== payload);
    });
    builder.addCase(addDrive.pending, (state) => {
      state.addDrive.errors = null;
      state.addDrive.status = REQUEST_STATUSES.LOADING;
    });
    builder.addCase(addDrive.fulfilled, (state) => {
      state.addDrive.status = REQUEST_STATUSES.SUCCEEDED;
    });
    builder.addCase(addDrive.rejected, (state, { payload }) => {
      state.addDrive.status = REQUEST_STATUSES.FAILED;
      state.addDrive.errors = payload;
    });
    builder.addCase(getDrives.pending, (state) => {
      state.list.errors = null;
      state.list.status = REQUEST_STATUSES.LOADING;
    });
    builder.addCase(getDrives.fulfilled, (state, { payload }) => {
      state.list.status = REQUEST_STATUSES.SUCCEEDED;
      state.list.data = payload;
    });
    builder.addCase(getDrives.rejected, (state, { payload }) => {
      state.list.status = REQUEST_STATUSES.FAILED;
      state.list.errors = payload;
    });
  },
});

export const drivesReducer = drivesSlice.reducer;
