const mongoose = require("mongoose")

const GuildSchema = new mongoose.Schema({
    guild_id: {
        type: String,
        required: true
    },
    new_request_channel: {
        type: String,
        required: false
    },
    new_service_channel: {
        type: String,
        required: false
    },
    notification_roles: {
        missions: {
            type: String,
            default: null
        },
        services: {
            type: String,
            default: null
        }
    }
});

module.exports = mongoose.model("guild-schema", GuildSchema)
