const client = require("../../system/client");
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const ThreadsSchema = require('../../schemas/threads-schema');

module.exports = {
    customId: "close",

    run: async (interaction) => {
        try {
            await interaction.deferUpdate();

            await interaction.message.delete();
        } catch (err) {
            interaction.editReply({ content: '⚠️ Une erreur est survenue', ephemeral: true });
            console.error(err);
        };
    }
};