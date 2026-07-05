const setBrowserOffline = async (page, context, isOffline) => {
  await context.setOffline(isOffline);
  await page.evaluate((offline) => {
    window.dispatchEvent(new Event(offline ? 'offline' : 'online'));
  }, isOffline);
};

module.exports = { setBrowserOffline };
