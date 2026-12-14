import 'dotenv/config';

export const env = {
    appName: process.env.APP_NAME || 'PocketBank',
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT || 3000),
};