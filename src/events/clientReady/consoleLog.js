require("colors");
const client = require("../../system/client");
module.exports = () => {
    console.log(`[INFO]`.blue + ` ${client.user.username} est en ligne`);
};
