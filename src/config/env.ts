import 'dotenv/config';

export const env = {
    appName: process.env.APP_NAME || 'PocketBank',
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT || 3000),

    database: {
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT || 3306),
        name: process.env.DB_DATABASE || 'wallet-app',
        username: process.env.DB_USERNAME || 'root',
        password: process.env.DB_PASSWORD || '',
    },
};