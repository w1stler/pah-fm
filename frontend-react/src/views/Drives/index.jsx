import {
  useEffect,
  useState,
} from 'react';
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Collapse,
  Typography,
} from '@mui/material';
import {
  useDispatch,
  useSelector,
} from 'react-redux';

import Page from '../../components/Page';
import useT from '../../utils/translation';
import { getDrives } from '../../store/slices/drives';
import {
  drivesListSelector,
  unsyncedDrivesSelector,
} from '../../store/selectors/drives';

const getCurrentMonthKey = () => {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, '0');

  return `${now.getFullYear()}-${month}`;
};

const getDriveDistance = drive => (
  drive.diffMileage ?? ((drive.endMileage || 0) - (drive.startMileage || 0))
);

const getPassengerName = drive => (
  [
    drive.passengers?.[0]?.firstName,
    drive.passengers?.[0]?.lastName,
  ].filter(Boolean).join(' ')
);

const getCurrentMonthTotal = (drives, currentMonth) => (
  drives
    .filter(drive => drive.date?.slice(0, 7) === currentMonth)
    .reduce((total, drive) => total + getDriveDistance(drive), 0)
);

const DriveHeading = ({ drive }) => {
  const fromTo = useT('From {from} to {destination}', {
    from: drive.startLocation || '',
    destination: drive.endLocation || '',
  });

  return (
    <Typography
      variant="h6"
      component="h3"
    >
      <Box
        component="span"
        sx={{
          fontWeight: 'fontWeightBold',
          mr: 1,
        }}
      >
        {drive.date}
      </Box>
      {fromTo}
    </Typography>
  );
};

const DetailLine = ({
  label,
  children,
}) => (
  <Typography>
    <Box
      component="span"
      sx={{
        fontWeight: 'fontWeightBold',
        mr: 1,
      }}
    >
      {label}
    </Box>
    <span>{children}</span>
  </Typography>
);

const DrivesView = () => {
  const [
    visibleDrive,
    setVisibleDrive,
  ] = useState(null);
  const dispatch = useDispatch();
  const title = useT('Drives');
  const syncedTitle = useT('Previous drives');
  const unsyncedTitle = useT('Unsynchronized drives');
  const emptyMessage = useT('You have no drives stored in database. You can add a new drive by choosing option from the menu.');
  const description = useT('Description:');
  const car = useT('With car:');
  const project = useT('Project');
  const passenger = useT('Passenger');
  const startingMileage = useT('Starting mileage:');
  const endingMileage = useT('Ending mileage:');
  const unverifiedDrive = useT('This drive was not verified, contact with a person from PAH responsible for drives to solve it.');
  const drives = useSelector(drivesListSelector).data || [];
  const unsyncedDrives = useSelector(unsyncedDrivesSelector).data || [];
  const currentMonth = getCurrentMonthKey();
  const totalMileage = getCurrentMonthTotal(drives, currentMonth);
  const unsyncedTotalMileage = getCurrentMonthTotal(unsyncedDrives, currentMonth);
  const totalMileageText = useT('Total {total} km', { total: totalMileage });
  const unsyncedTotalMileageText = useT('Total {total} km', { total: unsyncedTotalMileage });
  const hasDrives = drives.length || unsyncedDrives.length;

  useEffect(() => {
    dispatch(getDrives());
  }, []);

  const renderDriveCards = (items, prefix, getKey) => items.map((drive) => {
    const driveKey = `${prefix}-${getKey(drive)}`;

    return (
      <Box
        sx={{ mb: 2 }}
        key={driveKey}
      >
        <Card data-testid="drive-card">
          <CardActionArea
            onClick={() => {
              setVisibleDrive(visibleDrive === driveKey ? null : driveKey);
            }}
            data-testid="drive-card-toggle"
          >
            <Box sx={{ p: 2 }}>
              <DriveHeading drive={drive} />
            </Box>
          </CardActionArea>
          <Collapse
            in={visibleDrive === driveKey}
            timeout="auto"
            unmountOnExit
          >
            <CardContent data-testid="drive-card-details">
              <DetailLine label={description}>
                {drive.description}
              </DetailLine>
              <DetailLine label={car}>
                {drive.car?.plates || ''}
              </DetailLine>
              <DetailLine label={passenger}>
                {getPassengerName(drive)}
              </DetailLine>
              <DetailLine label={project}>
                {drive.project?.title || ''}
              </DetailLine>
              <DetailLine label={startingMileage}>
                {drive.startMileage}
              </DetailLine>
              <DetailLine label={endingMileage}>
                {drive.endMileage}
              </DetailLine>
              {!drive.isVerified && (
                <Box
                  role="alert"
                  sx={{ mt: 2 }}
                >
                  <Typography>
                    {unverifiedDrive}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Collapse>
        </Card>
      </Box>
    );
  });

  return (
    <Page title={title}>
      <Typography
        variant="h2"
        component="h2"
      >
        {title}
      </Typography>
      <Box
        data-testid="drives-list"
        sx={{
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {!hasDrives && (
          <Box
            role="alert"
            sx={{ mt: 2 }}
          >
            <Typography>{emptyMessage}</Typography>
          </Box>
        )}
        {Boolean(unsyncedDrives.length) && (
          <>
            <Typography
              variant="h4"
              component="h3"
            >
              {unsyncedTitle}
            </Typography>
            <Typography>{unsyncedTotalMileageText}</Typography>
            {renderDriveCards(unsyncedDrives, 'unsynced', drive => drive.timestamp)}
          </>
        )}
        {Boolean(drives.length) && (
          <>
            <Typography
              variant="h4"
              component="h3"
            >
              {syncedTitle}
            </Typography>
            <Typography>{totalMileageText}</Typography>
            {renderDriveCards(drives, 'synced', drive => drive.id)}
          </>
        )}
      </Box>
    </Page>
  );
};

export default DrivesView;
