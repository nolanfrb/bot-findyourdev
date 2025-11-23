require("dotenv/config");
require("./handlers/eventHandler");
require("./api/listener");
require("./system/mongo");

const client = require("./system/client");


client.login(process.env.BOT_TOKEN);