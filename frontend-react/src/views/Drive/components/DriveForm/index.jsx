import {
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  useDispatch,
  useSelector,
} from 'react-redux';

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { useFormik } from 'formik';
import * as yup from 'yup';

import useT from '../../../../utils/translation';
import {
  hashDict,
  verify,
} from '../../../../utils/crypto';

import { addDrive } from '../../../../store/slices/drives';
import { addDriveErrorsSelector } from '../../../../store/selectors/drives';

import { FIELDS } from './helpers';
import VerifyForm from '../VerifyForm';

const dialogPaperSx = theme => ({
  width: 560,
  p: 2,
  [theme.breakpoints.down('sm')]: {
    width: 'calc(100vw - 20px)',
    m: 2.5,
    maxWidth: 560,
  },
});

const fieldTestId = labelName => (
  `drive-${labelName.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`
);

const emptyStringToUndefined = (value, originalValue) => (
  originalValue === '' ? undefined : value
);

const hasMileageOrderValues = (first, second) => (
  first !== '' &&
  second !== '' &&
  first !== undefined &&
  second !== undefined
);

const getDeliveryStatus = () => (
  typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'online'
);

const DriveForm = ({
  cars,
  projects,
  passengers,
}) => {
  const dispatch = useDispatch();
  const formErrors = useSelector(addDriveErrorsSelector);

  const [
    isConfirmationDialogOpen,
    setIsConfirmationDialogOpen,
  ] = useState(false);

  const [
    submittedDriveResult,
    setSubmittedDriveResult,
  ] = useState(null);

  const selectItems = useMemo(() => ({
    project: projects.map(({
      id,
      title,
    }) => ({
      id,
      name: title,
    })),
    car: cars.map(({
      id,
      plates,
    }) => ({
      id,
      name: plates,
    })),
    passenger: passengers.map(({
      id,
      firstName,
      lastName,
    }) => ({
      id,
      name: `${firstName} ${lastName}`,
    })),
  }), [
    cars,
    passengers,
    projects,
  ]);
  const traveled = useT('traveled');
  const submit = useT('Submit');
  const clear = useT('Clear');
  const dialogTitle = useT('Confirm drive');
  const submissionMessage = useT('Drive was successfully added to database.');
  const offlineSubmissionMessage = useT('Drive will be added to database after restoring connection to the internet');
  const unverifiedInfo = useT('This drive was not verified, contact with a person from PAH responsible for drives to solve it.');
  const verifiedInfo = useT('This drive was verified.');
  const ok = useT('ok');
  const startMileageOrderError = useT('Start mileage is incorrect');
  const endMileageOrderError = useT('End mileage is incorrect');

  const translatedFieldsLabels = {
    date: useT('Date'),
    startLocation: useT('Start location'),
    startMileage: useT('Starting mileage'),
    project: useT('Project'),
    car: useT('Car'),
    passenger: useT('Passenger'),
    description: useT('Description'),
    endLocation: useT('End location'),
    endMileage: useT('Ending mileage'),
  };

  const validationSchema = yup.object().shape({
    date: yup.string()
      .required(useT('Date is required')),
    startLocation: yup.string()
      .required(useT('Start location is required')),
    startMileage: yup.number()
      .transform(emptyStringToUndefined)
      .min(0, useT('Starting mileage should be greater or equal to 0'))
      .required(useT('Starting mileage is required'))
      .test(
        {
          message: startMileageOrderError,
          test: (value, path) => {
            const { parent: { endMileage } } = path;

            if (!hasMileageOrderValues(value, endMileage)) {
              return true;
            }

            return Number(value) < Number(endMileage);
          },
        }
      ),
    project: yup.string()
      .required(useT('Project is required')),
    car: yup.string()
      .required(useT('Car is required')),
    passenger: yup.string()
      .required(useT('Passenger is required')),
    endLocation: yup.string()
      .required(useT('End location is required')),
    endMileage: yup.number()
      .transform(emptyStringToUndefined)
      .required(useT('Ending mileage is required'))
      .min(0, useT('Ending mileage should be greater or equal to 0'))
      .test(
        {
          message: endMileageOrderError,
          test: (value, path) => {
            const { parent: { startMileage } } = path;

            if (!hasMileageOrderValues(value, startMileage)) {
              return true;
            }

            return Number(value) > Number(startMileage);
          },
        }
      ),
  });

  const fieldList = FIELDS.map((field) => {
    const isSelect = field.type === 'select';

    return {
      ...field,
      translatedLabel: translatedFieldsLabels[field.labelName],
      isTextField: !isSelect,
      ...(isSelect ? { items: selectItems[field.labelName] } : {}),
    };
  });

  const formik = useFormik({
    initialValues: {
      date: new Date().toISOString()
        .split('T')[0],
      startLocation: '',
      startMileage: '',
      project: '',
      car: '',
      passenger: '',
      description: '',
      endLocation: '',
      endMileage: '',
    },
    validationSchema,
    onSubmit: () => {
      setIsConfirmationDialogOpen(true);
    },
  });

  const traveledDistance = useMemo(
    () => Math.max(formik.values.endMileage - formik.values.startMileage, 0),
    [
      formik.values.endMileage,
      formik.values.startMileage,
    ]
  );

  useEffect(() => {
    if (formErrors) {
      const {
        passengers: passengersError,
      } = formErrors;

      formik.setErrors({
        passenger: passengersError?.[0],
      });
    }
  }, [formErrors]);

  const hashDriveChecksum = useMemo(
    () => String(hashDict({
      car: { id: formik.values.car },
      project: { id: formik.values.project },
      passengers: [{ id: formik.values.passenger }],
      startLocation: formik.values.startLocation,
      endLocation: formik.values.endLocation,
      startMileage: formik.values.startMileage,
      endMileage: formik.values.endMileage,
    })).padStart(6, '0'),
    [formik.values]
  );

  const buildDrivePayload = (values = {}) => {
    const {
      car,
      project,
      passenger,
      ...rest
    } = formik.values;

    return {
      ...rest,
      isVerified: false,
      car: { id: car },
      project: { id: project },
      passengers: [{ id: passenger }],
      timestamp: Math.floor(Date.now() / 1000),
      ...values,
    };
  };

  const submitDrive = (payload, status) => (
    dispatch(addDrive(payload))
      .then(() => {
        setIsConfirmationDialogOpen(false);
        setSubmittedDriveResult({
          delivery: getDeliveryStatus(),
          verification: status,
        });
        formik.resetForm();
      })
  );

  const handleSkip = () => {
    const payload = buildDrivePayload({ isVerified: false });

    return submitDrive(payload, 'unverified');
  };

  const handleVerify = (values) => {
    const passenger = passengers.find(({ id }) => (
      String(id) === String(formik.values.passenger)
    ));
    const isVerified = Boolean(
      passenger && verify(
        hashDriveChecksum,
        values.signature || 0,
        passenger.rsaPubE,
        passenger.rsaModulusN
      )
    );
    const payload = buildDrivePayload({
      signature: Number(values.signature),
      isVerified,
    });

    return submitDrive(payload, isVerified ? 'verified' : 'unverified');
  };

  return (
    <>
      <form
        onSubmit={formik.handleSubmit}
        noValidate
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            pt: 3,
          }}
        >
          {fieldList.map((field) => {
            const {
              translatedLabel,
              labelName,
              type,
              items,
            } = field;

            if (!field.isTextField) {
              return (
                <Box
                  sx={{ mb: 3 }}
                  key={labelName}
                >
                  <FormControl
                    fullWidth
                    error={formik.touched[labelName] && Boolean(formik.errors[labelName])}
                  >
                    <InputLabel htmlFor={labelName}>
                      {translatedLabel}
                    </InputLabel>
                    <Select
                      name={labelName}
                      label={translatedLabel}
                      value={formik.values[labelName]}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched[labelName] && Boolean(formik.errors[labelName])}
                      SelectDisplayProps={{ 'data-testid': fieldTestId(labelName) }}
                    >
                      {items.map(item => (
                        <MenuItem
                          value={item.id}
                          key={item.id}
                        >
                          {item.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {formik.touched[labelName] && Boolean(formik.errors[labelName]) && (
                      <FormHelperText error>{formik.errors[labelName]}</FormHelperText>
                    )}
                  </FormControl>
                </Box>
              );
            }

            return (
              <Box
                sx={{ mb: 3 }}
                key={labelName}
              >
                <TextField
                  id={`drive-${labelName}-label`}
                  name={labelName}
                  fullWidth
                  label={translatedLabel}
                  type={type}
                  value={formik.values[labelName]}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched[labelName] && Boolean(formik.errors[labelName])}
                  helperText={formik.touched[labelName] && formik.errors[labelName]}
                  slotProps={{ htmlInput: { 'data-testid': fieldTestId(labelName) } }}
                  {...(type === 'date' ? { InputLabelProps: { shrink: true } } : {})}
                />
              </Box>
            );
          })}
        </Box>
        <p data-testid="drive-distance">
          {`${traveledDistance} km ${traveled}`}
        </p>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={formik.isSubmitting}
            data-testid="form-submit"
          >
            {submit}
          </Button>
          <Button
            type="button"
            variant="contained"
            onClick={formik.resetForm}
            data-testid="form-reset"
          >
            {clear}
          </Button>
        </Box>
      </form>
      <Dialog
        slotProps={{
          paper: {
            sx: dialogPaperSx,
          },
        }}
        open={isConfirmationDialogOpen}
      >
        <DialogTitle>{dialogTitle}</DialogTitle>
        <DialogContent>
          <VerifyForm
            onSkip={handleSkip}
            onSubmit={handleVerify}
            checksum={hashDriveChecksum}
          />
        </DialogContent>
      </Dialog>
      <Dialog
        slotProps={{
          paper: {
            sx: dialogPaperSx,
          },
        }}
        open={Boolean(submittedDriveResult)}
      >
        <DialogTitle>
          {submittedDriveResult?.delivery === 'offline' ?
            offlineSubmissionMessage :
            submissionMessage}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {submittedDriveResult?.verification === 'verified' ? verifiedInfo : unverifiedInfo}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setSubmittedDriveResult(null)}
            color="primary"
          >
            {ok}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default DriveForm;
