const mongoose = require("mongoose")

const ThreadsSchema = mongoose.Schema({
    buyer_discord_id: {
        type: String
    },
    seller_discord_id: {
        type: String
    },
    listing_title: {
        type: String
    },
    listing_link: {
        type: String
    },
    listing_payment_link: {
        type: String
    },
    thread_url: {
        type: String
    },
    last_message_time: {
        type: Date,
        default: Date.now
    },
    warning_sent_at: {
        type: Date,
        default: null
    },
})

module.exports = mongoose.model("threads-schema", ThreadsSchema)
