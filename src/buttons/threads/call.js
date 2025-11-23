const client = require("../../system/client");
const { threadChannelId, callCategoryId } = require("../../../config.json");
const { PermissionFlagsBits, ChannelType } = require("discord.js");

const ThreadsSchema = require('../../schemas/threads-schema');

const cooldowns = new Map();
const COOLDOWN_TIME = 60000; // 1 minute cooldown
const CHECK_INTERVAL = 5000; // Vérifie toutes les 5 secondes
const EMPTY_DURATION = 60000; // Durée maximale d'inactivité (1 minute)

module.exports = {
    customId: "thread.call",

    run: async (interaction) => {
        try {
            const { channel: threadChannel, guildId, member, user } = interaction;

            // Check cooldown
            if (cooldowns.has(user.id)) {
                const expirationTime = cooldowns.get(user.id) + COOLDOWN_TIME;
                if (Date.now() < expirationTime) {
                    const timeLeft = (expirationTime - Date.now()) / 1000;
                    return interaction.reply({ content: `⚠️ Veuillez attendre encore ${timeLeft.toFixed(1)} secondes avant d'utiliser cette commande à nouveau.`, ephemeral: true });
                }
            }

            if (!threadChannel.isThread())
                return interaction.reply({ content: '⚠️ Ceci n\'est pas un fil de discussion', ephemeral: true });

            if (threadChannel.parentId !== threadChannelId)
                return interaction.reply({ content: '⚠️ Ceci n\'est pas un fil de discussion valide', ephemeral: true });

            const thread = await ThreadsSchema.findOne({ thread_url: threadChannel.url });

            if (!thread)
                return interaction.reply({ content: '⚠️ Ce fil de discussion n\'existe pas', ephemeral: true });

            if (user.id !== thread.buyer_discord_id && user.id !== thread.seller_discord_id)
                return interaction.reply({ content: '⚠️ Vous ne faites pas partie de ce fil de discussion', ephemeral: true });

            const callCategory = await client.channels.fetch(callCategoryId);

            const buyer = await interaction.guild.members.fetch(thread.buyer_discord_id);
            const seller = await interaction.guild.members.fetch(thread.seller_discord_id);
            const everyoneRole = interaction.guild.roles.everyone;

            const callChannel = await callCategory.guild.channels.create({
                name: `Appel ${interaction.user.username}`,
                type: ChannelType.GuildVoice,
                parent: callCategory.id,
                permissionOverwrites: [
                    {
                        id: buyer.id,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect, PermissionFlagsBits.Speak],
                    },
                    {
                        id: seller.id,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect, PermissionFlagsBits.Speak],
                    },
                    {
                        id: everyoneRole.id,
                        deny: [PermissionFlagsBits.ViewChannel],
                    },
                ],
            });

            // Surveillance continue du channel vocal pour inactivité
            let emptySince = null;

            const interval = setInterval(() => {
                if (callChannel.members.size === 0) {
                    // Le channel est vide
                    if (!emptySince) {
                        emptySince = Date.now();
                    } else if (Date.now() - emptySince >= EMPTY_DURATION) {
                        // Le channel est vide depuis trop longtemps, suppression
                        callChannel.delete().catch(console.error);
                        clearInterval(interval); // Arrête la surveillance
                    }
                } else {
                    // Réinitialise le compteur si quelqu'un rejoint
                    emptySince = null;
                }
            }, CHECK_INTERVAL);

            const otherMember = user.id === thread.buyer_discord_id ? seller : buyer;

            interaction.reply({
                content: `Un appel a été créé avec ${otherMember.user}. \nRejoignez l'appel ici : ${callChannel.toString()}`,
            });

            // Set cooldown
            cooldowns.set(user.id, Date.now());

        } catch (err) {
            console.error(err);
            interaction.reply({ content: '⚠️ Une erreur est survenue', ephemeral: true });
        }
    }
};
