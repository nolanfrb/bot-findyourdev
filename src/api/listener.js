const express = require("express");
const fs = require("fs");
const https = require("https");
const app = express();
const authentification = require("../middlewares/authentification");
const client = require("../system/client");
require("dotenv/config");
const jwt = require("jsonwebtoken");
const createthread = require("../events/createthread/createthread");
const isAllowedDomain = require("../middlewares/isalloweddomain");
const cors = require("cors");

app.use(cors());

app.use(express.json());

// app.use(isAllowedDomain);

app.listen(process.env.PORT, "0.0.0.0", () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});

app.post("/api/discord/new-service", authentification, async (req, res) => {
  try {
    client.emit("notif-service", req.body);
    res.status(201).send("Request notification created");
  } catch (error) {
    console.log(`[ERROR] ${error}`);
    res.status(500).send("Internal server error");
  }
});

app.post("/api/discord/new-request", authentification, async (req, res) => {
  try {
    client.emit("notif-request", req.body);
    res.status(201).send("Request notification created");
  } catch (error) {
    console.log(`[ERROR] ${error}`);
    res.status(500).send("Internal server error");
  }
});

app.post("/api/discord/create-thread", authentification, async (req, res) => {
  try {
    const threadUrl = await createthread(req.body);

    if (!threadUrl) {
      return res.status(400).json({
        success: false,
        error: "Failed to create thread",
      });
    }

    res.status(201).json({
      success: true,
      message: "New thread created",
      data: { threadUrl },
    });
  } catch (error) {
    console.error(`[ERROR] ${error}`);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  if (!req.body.password) {
    return res.status(400).send("Missing username or password");
  }

  if (req.body.password !== process.env.AUTH_PASSWORD) {
    return res.status(401).send("Invalid credentials");
  }

  const token = jwt.sign({ user: req.body.user }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });

  res.status(200).send({ token });
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// https.createServer(options, app).listen(process.env.PORT, () => {
//   console.log(`HTTPS Server is running on port ${process.env.PORT}`);
// });
