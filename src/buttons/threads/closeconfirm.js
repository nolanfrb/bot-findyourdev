const client = require("../../system/client");
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { threadChannelId } = require("../../../config.json");

const ThreadsSchema = require('../../schemas/threads-schema');

module.exports = {
    customId: "thread.closeconfirm",

    run: async (interaction) => {
        await interaction.deferReply();

        try {

            const { channel: threadChannel, guildId, member, user } = interaction;

            if (!threadChannel.isThread())
                return interaction.editReply({ content: '⚠️ Ceci n\'est pas un fil de discussion', ephemeral: true });

            if (threadChannel.parentId !== threadChannelId)
                return interaction.editReply({ content: '⚠️ Ceci n\'est pas un fil de discussion valide', ephemeral: true });

            const thread = await ThreadsSchema.findOne({ thread_url: threadChannel.url });

            if (!thread)
                return interaction.editReply({ content: '⚠️ Ce fil de discussion n\'existe pas', ephemeral: true });

            if (user.id !== thread.buyer_discord_id && user.id !== thread.seller_discord_id)
                return interaction.editReply({ content: '⚠️ Vous ne faites pas partie de ce fil de discussion', ephemeral: true });

            await ThreadsSchema.findOneAndDelete({ thread_url: threadChannel.url });

            await threadChannel.setLocked(true);
            await threadChannel.setArchived(true);
            const deleteMessage = new EmbedBuilder()
                .setTitle('Discussion fermée')
                .setDescription(`Le fil de discussion a été archivé avec succès par <@${user.id}>`)
                .setColor(0x2B2D31);
            return interaction.editReply({ embeds: [deleteMessage]});
        } catch (err) {
            console.error(err);
            interaction.reply({ content: '⚠️ Une erreur est survenue', ephemeral: true });
        };
    }
};