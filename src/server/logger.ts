import { createLogger, format, transports } from "winston";

const logger = createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: format.combine(
    format.timestamp(),
    format.printf(({ level, message, timestamp }) => {
      return `${timestamp as string} [${level.toUpperCase()}]: ${message as string}`;
    }),
  ),
  transports: [new transports.Console()],
});

export default logger;
