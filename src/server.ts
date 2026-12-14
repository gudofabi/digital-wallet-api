import app from './app.js';
import { env } from './config/env.js';

/**
 * Starts the HTTP server on the configured port.
 * The callback takes no parameters and logs when the server starts listening.
 */
app.listen(env.port, () => {
    console.log(
        `${env.appName} running on port ${env.port}`
    );
});
