const defaultDriverUsername = 'driver@codeforpoznan.pl';
const defaultDriverPassword = 'pass123';

const getBaseURL = () => process.env.BASE_URL || 'http://localhost:8080';

const getDriverCredentials = () => ({
  username: process.env.E2E_DRIVER_USERNAME || defaultDriverUsername,
  password: process.env.E2E_DRIVER_PASSWORD || defaultDriverPassword,
});

const allowRealDriveWrites = () => process.env.E2E_ALLOW_REAL_WRITES === 'true';

module.exports = {
  allowRealDriveWrites,
  getBaseURL,
  getDriverCredentials,
};
