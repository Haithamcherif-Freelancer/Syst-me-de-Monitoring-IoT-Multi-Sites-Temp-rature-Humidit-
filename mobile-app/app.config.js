const fs = require('fs');
const path = require('path');

module.exports = ({ config }) => {
  const googleServicesPath = path.join(__dirname, 'google-services.json');

  if (fs.existsSync(googleServicesPath)) {
    return {
      ...config,
      android: {
        ...config.android,
        googleServicesFile: './google-services.json',
      },
    };
  }

  return config;
};
