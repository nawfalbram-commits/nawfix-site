import "express";
import "cors";
import "helmet";
import "dotenv";
import "express-rate-limit";
import "@google/genai";

import { withLambda } from "@netlify/aws-lambda-compat";
import serverless from "serverless-http";
import app from "../../server.js";

export default withLambda(serverless(app));

export const config = {
  path: "/api/chat",
  rateLimit: {
    windowLimit: 5,
    windowSize: 60,
    aggregateBy: ["ip", "domain"]
  }
};