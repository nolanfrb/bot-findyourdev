const GuildSchema = require("../../schemas/guild-schema");

function guildDelete(guild) {
    GuildSchema.findOneAndDelete({ guild_id: guild.id })
        .then(() => {
            console.log(`[INFO]`.blue + ` ${guild.name} a été supprimé`);
        })
        .catch((err) => {
            console.error(err);
        });
}

module.exports = guildDelete;