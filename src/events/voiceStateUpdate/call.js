const client = require('../../system/client');
const { ChannelType } = require('discord.js');
const { callCategoryId } = require("../../../config.json");

module.exports = async (oldState, newState) => {
    if (oldState.member.user.bot)
        return

    const category = oldState.guild.channels.cache.find(channel => channel.type === ChannelType.GuildCategory && channel.id === callCategoryId)
    if (!category)
        return
    if (oldState.channel && oldState.channel.parentId != category.id)
        return

    // On user left the call
    if (oldState?.channel && !newState?.channel) {
        if (oldState.channel.members.size === 0) {
            setTimeout(() => {
                if (oldState.channel.members.size === 0) {
                    oldState.channel.delete();
                }
            }, 5000);
        }
    }
};
