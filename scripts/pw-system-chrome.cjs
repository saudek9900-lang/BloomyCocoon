// Opt-in: with PW_USE_SYSTEM_CHROME=1, Playwright tests launch the installed Google Chrome
// (macOS 12 cannot install Playwright's Chromium). Without the variable, nothing changes.
module.exports = function useSystemChrome(chromium) {
  if (process.env.PW_USE_SYSTEM_CHROME !== '1') return chromium;
  const launch = chromium.launch.bind(chromium);
  chromium.launch = (options = {}) => launch({ channel: 'chrome', ...options });
  return chromium;
};
