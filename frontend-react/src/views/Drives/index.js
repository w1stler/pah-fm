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
} from '@material-ui/core';
import {
  useDispatch,
  useSelector,
} from 'react-redux';

import Page from '../../components/Page';
import useT from '../../utils/translation';
import { getDrives } from '../../store/slices/drives';
import { drivesListSelector } from '../../store/selectors/drives';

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

const formatFromTo = (template, drive) => (
  template
    .replace('{from}', drive.startLocation || '')
    .replace('{destination}', drive.endLocation || '')
);

const DetailLine = ({
  label,
  children,
}) => (
  <Typography>
    <Box
      component="span"
      fontWeight="fontWeightBold"
      mr={1}
    >
      {label}
    </Box>
    <span>{children}</span>
  </Typography>
);

const DrivesView = () => {
  const [visibleDrive, setVisibleDrive] = useState(null);
  const dispatch = useDispatch();
  const title = useT('Previous drives');
  const emptyMessage = useT('You have no drives stored in database. You can add a new drive by choosing option from the menu.');
  const fromTo = useT('From {from} to {destination}');
  const description = useT('Description:');
  const car = useT('With car:');
  const project = useT('Project');
  const passenger = useT('Passenger');
  const startingMileage = useT('Starting mileage:');
  const endingMileage = useT('Ending mileage:');
  const distance = useT('Distance:');
  const unverifiedDrive = useT('This drive was not verified, contact with a person from PAH responsible for drives to solve it.');
  const drives = useSelector(drivesListSelector).data || [];
  const currentMonth = getCurrentMonthKey();
  const totalMileage = drives
    .filter(drive => drive.date?.slice(0, 7) === currentMonth)
    .reduce((total, drive) => total + getDriveDistance(drive), 0);
  const totalMileageText = useT('Total {total} km', { total: totalMileage });

  useEffect(() => {
    dispatch(getDrives());
  }, []);

  return (
    <Page title={title}>
      <Typography
        variant="h2"
        component="h2"
      >
        {title}
      </Typography>
      <Box
        display="flex"
        flexDirection="column"
        data-testid="drives-list"
      >
        {drives.length ? (
          <Typography>{totalMileageText}</Typography>
        ) : (
          <Box
            role="alert"
            mt={2}
          >
            <Typography>{emptyMessage}</Typography>
          </Box>
        )}
        {drives.map(drive => (
          <Box
            mb={2}
            key={drive.id}
          >
            <Card data-testid="drive-card">
              <CardActionArea
                onClick={() => {
                  setVisibleDrive(visibleDrive === drive.id ? null : drive.id);
                }}
                data-testid="drive-card-toggle"
              >
                <Box p={2}>
                  <Typography
                    variant="h6"
                    component="h3"
                  >
                    <Box
                      component="span"
                      fontWeight="fontWeightBold"
                      mr={1}
                    >
                      {drive.date}
                    </Box>
                    {formatFromTo(fromTo, drive)}
                  </Typography>
                </Box>
              </CardActionArea>
              <Collapse
                in={visibleDrive === drive.id}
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
                  <DetailLine label={distance}>
                    {`${getDriveDistance(drive)} km`}
                  </DetailLine>
                  {!drive.isVerified && (
                    <Box
                      role="alert"
                      mt={2}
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
        ))}
      </Box>
    </Page>
  );
};

export default DrivesView;
