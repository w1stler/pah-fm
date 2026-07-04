import {
  Box,
  Button,
  TextField,
} from '@mui/material';
import { useFormik } from 'formik';
import * as yup from 'yup';

import useT from '../../../../utils/translation';

const VerifyForm = ({
  checksum,
  onSubmit,
  onSkip,
}) => {
  const submit = useT('Submit');
  const skip = useT('Skip');

  const translatedFieldsLabels = {
    checksum: useT('Drive checksum'),
    signature: useT('Signature'),
  };

  const validationSchema = yup.object().shape({
    checksum: yup.string(),
    signature: yup.string()
      .required(useT('Signature is required')),
  });

  const formik = useFormik({
    initialValues: {
      checksum,
      signature: '',
    },
    validationSchema,
    onSubmit: (values) => {
      onSubmit(values);
    },
  });

  return (
    <form
      onSubmit={formik.handleSubmit}
      noValidate
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box sx={{ mb: 3 }}>
          <TextField
            id="verify-checksum"
            name="checksum"
            disabled
            fullWidth
            label={translatedFieldsLabels.checksum}
            type="text"
            value={formik.values.checksum}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            slotProps={{ htmlInput: { 'data-testid': 'verify-checksum' } }}
          />
        </Box>
        <Box sx={{ mb: 3 }}>
          <TextField
            id="verify-signature"
            name="signature"
            fullWidth
            label={translatedFieldsLabels.signature}
            type="text"
            value={formik.values.signature}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.signature && Boolean(formik.errors.signature)}
            helperText={formik.touched.signature && formik.errors.signature}
            slotProps={{ htmlInput: { 'data-testid': 'verify-signature' } }}
          />
        </Box>
      </Box>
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
          data-testid="verify-submit"
        >
          {submit}
        </Button>
        <Button
          type="button"
          variant="contained"
          onClick={onSkip}
          data-testid="verify-skip"
        >
          {skip}
        </Button>
      </Box>
    </form>
  );
};

export default VerifyForm;
