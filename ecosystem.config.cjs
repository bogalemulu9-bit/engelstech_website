// PM2 process file for the Hostinger VPS:  pm2 start ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: 'engelstech',
      cwd: './server',
      script: 'dist/index.js',
      instances: 1,
      autorestart: true,
      max_memory_restart: '400M',
      env: { NODE_ENV: 'production' },
      time: true,
    },
  ],
};
