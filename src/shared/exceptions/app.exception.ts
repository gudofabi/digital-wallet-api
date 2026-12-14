export class AppException extends Error {
    /**
     * Creates an application error that the error middleware can return to clients.
     * @param statusCode - HTTP status code to use in the error response.
     * @param message - Error message to include in the response body.
     */
    constructor(
        public readonly statusCode: number,
        message: string
    ) {
        super(message);
        this.name = 'AppException';
    }
}
