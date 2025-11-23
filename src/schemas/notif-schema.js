const mongoose = require("mongoose")

const NotifSchema = new mongoose.Schema({
    listing_id: {
        type: Number,
        unique: true,
        required: true
    },
    listing_title: {
        type: String,
        required: true
    },
    listing_url: {
        type: String,
        required: true
    },
    listing_desc: {
        type: String,
        required: true
    },
    listing_price: {
        type: Number,
        required: true
    },
    seller_discord_id: {
        type: String,
        required: true
    },
    type: {
        type: String,
        required: true
    },
    timestamp : {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("notif-schema", NotifSchema)
