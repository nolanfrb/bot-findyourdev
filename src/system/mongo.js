const mongoose = require('mongoose');
require("colors");

mongoose.connect(process.env.MONGO_URI, {
}).then(() => {
    console.log(`[INFO]`.blue + ` Connecté à MongoDB`);
});

mongoose.connection.on('error', console.error);

module.exports = mongoose;
