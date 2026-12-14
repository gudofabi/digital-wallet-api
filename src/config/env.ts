import 'dotenv/config';

/**
 * Reads a required environment variable and rejects missing or empty values.
 * @param key - Name of the environment variable to read.
 * @returns The nonempty environment variable value.
 * @throws {Error} When the variable is missing or empty.
 */
function requireEnv(key: string): string {
    const value = process.env[key];

    if (!value) {
        throw new Error(`${key} is required`);
    }

    return value;
}

export const env = {
    appName: process.env.APP_NAME || 'PocketBank',
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT || 3000),

    database: {
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT || 3306),
        name: process.env.DB_DATABASE || 'pocketbank',
        username: process.env.DB_USERNAME || 'root',
        password: process.env.DB_PASSWORD || '',
    },

    jwt: {
        secret: requireEnv('JWT_SECRET'),
    },
};

if (env.jwt.secret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters');
}



