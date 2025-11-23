const client = require("../../system/client");
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { threadChannelId, reportChannelId } = require("../../../config.json");

const ThreadsSchema = require('../../schemas/threads-schema');

const cooldowns = new Map();
const COOLDOWN_TIME = 60000; // 1 minute cooldown

module.exports = {
    customId: "thread.report",

    run: async (interaction) => {
        await interaction.deferReply({ ephemeral: true });
        try {

            const { channel: threadChannel, guildId, member, user } = interaction;

            // Check cooldown
            if (cooldowns.has(user.id)) {
                const expirationTime = cooldowns.get(user.id) + COOLDOWN_TIME;
                if (Date.now() < expirationTime) {
                    const timeLeft = (expirationTime - Date.now()) / 1000;
                    return interaction.editReply({ content: `⚠️ Veuillez attendre encore ${timeLeft.toFixed(1)} secondes avant d'utiliser cette commande à nouveau.`, ephemeral: true });
                }
            }

            if (!threadChannel.isThread())
                return interaction.editReply({ content: '⚠️ Ceci n\'est pas un fil de discussion', ephemeral: true });

            if (threadChannel.parentId !== threadChannelId)
                return interaction.editReply({ content: '⚠️ Ceci n\'est pas un fil de discussion valide', ephemeral: true });

            const thread = await ThreadsSchema.findOne({ thread_url: threadChannel.url });

            if (!thread)
                return interaction.editReply({ content: '⚠️ Ce fil de discussion n\'existe pas', ephemeral: true });

            if (user.id !== thread.buyer_discord_id && user.id !== thread.seller_discord_id)
                return interaction.editReply({ content: '⚠️ Vous ne faites pas partie de ce fil de discussion', ephemeral: true });

            const reportChannel = await client.channels.fetch(reportChannelId);

            const embed = new EmbedBuilder()

            embed.setTitle('Nouveau signalement de fil de discussion')
                .setColor('#FF0000')
                .setDescription(`Un fil de discussion a été signalé par ${user.tag}`)
                .addFields(
                    { name: 'Fil de discussion', value: `**[${threadChannel.name}](${threadChannel.url})**`, inline: true },
                    { name: 'Signaleur', value: `${user}`, inline: true },
                    { name: 'Date de signalement', value: `${new Date().toLocaleString("fr-FR", { hour: '2-digit', minute: '2-digit', second: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })}`, inline: true },
                    { name: 'Acheteur', value: `<@${thread.buyer_discord_id}>`, inline: true },
                    { name: 'Vendeur', value: `<@${thread.seller_discord_id}>`, inline: true },
                    { name: 'Date de création', value: `${threadChannel.createdAt.toLocaleString("fr-FR", { hour: '2-digit', minute: '2-digit', second: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })}`, inline: true }
                )
                .setTimestamp();

            await reportChannel.send({ embeds: [embed] });
            interaction.editReply({ content: '📞 Votre rapport a été envoyé au staff.', ephemeral: true });

            // Set cooldown
            cooldowns.set(user.id, Date.now());

        } catch (err) {
            console.error(err);
            interaction.reply({ content: '⚠️ Une erreur est survenue', ephemeral: true });
        };
    }
};