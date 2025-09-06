import { ErrorRequestHandler } from "express";
import { ApiError } from "../utils";


export const errorConverter: ErrorRequestHandler = (errors, request, response, next) => {
    let error = errors;

    if (!(error instanceof ApiError)) {
        const statusCode = error.statusCode || (error instanceof Error ? 400 : 500)

        const message = error.message || (statusCode === 400 ? "Bad Request" : "Internal Server Error.")
        error = new ApiError(statusCode, message, false, error.stack.toString())
    }

    next(error);
}


export const errorHandler: ErrorRequestHandler = (errors, request, response, next) => {
    let { statusCode, message } = errors;

    if (process.env.NODE_ENV === "production" && !errors.isOperational) {
        statusCode = 500;
        message = "Internal Server Error";
    }

    response.locals.errorMessage = errors.message;

    const finalResponse = {
        code: statusCode,
        message,
        ...(process.env.NODE_ENV === "development" && { stack: errors.stack })
    }

    if (process.env.NODE_ENV === "development") {
        console.error(errors);
    }

    response.status(statusCode).json(finalResponse);
    next();
}