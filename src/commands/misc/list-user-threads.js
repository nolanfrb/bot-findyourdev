const client = require("../../system/client");
const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require("discord.js")
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const ThreadsSchema = require('../../schemas/threads-schema');

module.exports = {
    data: new SlashCommandBuilder()
        .setName("list-user-threads")
        .setDescription("List all threads of a user")
        .addUserOption(option => option
            .setName('member')
            .setDescription("The member to list threads")
            .setRequired(true)
        ),

    async run(interaction) {
        try {
            const member = await interaction.options.getMember('member');
            if (!member) return interaction.reply('⚠️ Please mention a user to call');

            const userThreads = await ThreadsSchema.find({
                $or: [
                    { buyer_discord_id: member.id },
                    { seller_discord_id: member.id }
                ]
            });

            const embed = new EmbedBuilder()
                .setTitle(`🧵 Threads of ${member.user.username}`)
                .setColor(0x2B2D31);
            const buyerThreads = userThreads.filter(thread => thread.buyer_discord_id === member.id);
            const sellerThreads = userThreads.filter(thread => thread.seller_discord_id === member.id);

            if (buyerThreads.length === 0 && sellerThreads.length === 0) {
                return interaction.reply({ content: '⚠️ No threads found for this user', ephemeral: true });
            }

            if (buyerThreads.length > 0) {
                embed.addFields({
                    name: '🛒 Threads as Buyer',
                    value: buyerThreads.map(thread => `- **[${thread.listing_title}](${thread.thread_url})**`).join('\n') || 'None'
                });
            }

            if (sellerThreads.length > 0) {
                embed.addFields({
                    name: '💼 Threads as Seller',
                    value: sellerThreads.map(thread => `- **[${thread.listing_title}](${thread.thread_url})**`).join('\n') || 'None'
                });
            }

            await interaction.reply({ embeds: [embed], ephemeral: true });

        } catch (err) {
            interaction.reply({ content: '⚠️ Une erreur est survenue', ephemeral: true });
            console.error(err);
        }
    }
}
