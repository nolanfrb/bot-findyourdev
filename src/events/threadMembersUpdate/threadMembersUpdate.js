const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { ChannelType, ThreadAutoArchiveDuration } = require('discord.js');
const client = require('../../system/client');

const ThreadsSchema = require('../../schemas/threads-schema');

module.exports = async (oldMembers, newMembers) => {

    // try {
    //     const addedMember = oldMembers.first()?.member
    //     if (!addedMember)
    //         return;
    //     const result = await ThreadsSchema.findOne({
    //         $or: [
    //             { buyer_discord_id: addedMember.user.id },
    //             { seller_discord_id: addedMember.user.id }
    //         ]
    //     });

    //     if (!result) {
    //         const thread = oldMembers.first().thread;
    //         if (thread) {
    //             await thread.members.remove(addedMember.id);
    //         }
    //     }

    // } catch (error) {
    //     console.error(`[ERROR]`, error);
    // }

};
