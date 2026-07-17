import { ErrorType } from "../types";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";

export function formatErrorMessage(error: unknown): ErrorType {
  if (typeof error === "object" && error !== null) {
    if ("data" in error && "status" in error) {
      const { data, status } = error as FetchBaseQueryError;

      if (status === 401) {
        return {
          error: "Invalid Credentials",
          message:
            (data as any).error?.message ||
            "You are not authorized to perform this action.",
        };
      } else if (status === 400) {
        return {
          error: "Bad Request",
          message:
            (data as any).error?.message ||
            "The request was invalid. Please check your input and try again.",
        };
      } else if ((status as number) >= 500) {
        return {
          error: "Server Error",
          message:
            (data as any).error?.message ||
            "An error occurred on the server. It was not you. Please try again later.",
        };
      } else {
        return {
          error: "An error occcured",
          message: (data as any).error?.message || "An error occured.",
        };
      }
    }

    if ("error" in error && "message" in error) {
      return {
        error: (error as any).error,
        message: (error as any).message,
      };
    }
  }

  return {
    error: "Unknown Error",
    message: "An unknown error occurred.",
  };
}
