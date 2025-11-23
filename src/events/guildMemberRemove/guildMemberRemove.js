const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const client = require('../../system/client');
const { threadChannelId, ServerId } = require('../../../config.json');
const ThreadsSchema = require('../../schemas/threads-schema');

module.exports = async (member) => {
    try {
        if (member.guild.id !== ServerId) return;

        const thread = await ThreadsSchema.findOne({
            $or: [
                { buyer_discord_id: member.user.id },
                { seller_discord_id: member.user.id }
            ]
        });
        if (thread) {
            const targetGuild = client.guilds.cache.get(ServerId);
            const threadChannel = targetGuild.channels.cache.get(thread.thread_url.split('/')[5]);
            if (threadChannel) {
                const deleteMessage = new EmbedBuilder()
                    .setTitle('Discussion fermée')
                    .setDescription(`Le membre ${member.user.tag} a quitté le serveur. Le fil de discussion a été archivé.`)
                    .setColor(0x2B2D31);
                await threadChannel.send({ embeds: [deleteMessage] });
                await threadChannel.setLocked(true);
                await threadChannel.setArchived(true);
                await ThreadsSchema.findOneAndDelete({ thread_url: thread.thread_url });
            }
        }
    } catch (error) {
        console.error(`[ERROR]`, error);
    }
};