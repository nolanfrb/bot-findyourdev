const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { ChannelType, ThreadAutoArchiveDuration } = require('discord.js');
const client = require('../../system/client');
const { reportChannelId, threadChannelId, blacklistedWords } = require('../../../config.json');

const ThreadsSchema = require('../../schemas/threads-schema');

const mpFields = [
    "mp",
    "dm",
    "prv",
    "message privé",
    "message privée",
    "message direct",
    "mp moi",
    "go mp",
]

module.exports = async (message) => {

    try {
        const { channel: threadChannel, author: user } = message;

        if (!threadChannel.isThread() || user.bot)
            return

        if (threadChannel.parentId !== threadChannelId)
            return

        const thread = await ThreadsSchema.findOne({ thread_url: threadChannel.url });

        if (!thread)
            return


        // if word = paypal, delete message and send a warning message
        // if word = bitcoin, delete message and send a warning message

        const warningEmbed = new EmbedBuilder()
            .setTitle('⚠️ Attention aux arnaques !')
            .setColor(0x2B2D31)
            .setDescription(
                `Pour éviter tout risque d'arnaque, placez vos fonds de manière sécurisé via la plateforme.`
            )
            .addFields(
                {
                    name: '💳 Moyens de paiement acceptés sur notre site',
                    value: `- **Carte bancaire**\n- **PayPal**\n- **Stripe**`
                },
                {
                    name: '❌ ATTENTION AUX PAIEMENTS HORS DE LA PLATEFORME',
                    value: `Les paiements effectués en dehors de la plateforme (comme "paiement entre amis") ne sont **pas sécurisés** et vous exposent à des risques d'arnaques.`
                }
            )
            .setFooter({ text: 'Utilisez uniquement la plateforme pour des transactions 100% sécurisées.' });

        const mpWarningMessage = "⚠️ <@" + user.id + "> Attention, les messages privés ne sont pas sécurisés. Pour votre sécurité, veuillez continuer la discussion dans ce thread.";
        const wordsInMessage = message.content.toLowerCase().split(/\b/);

        if (blacklistedWords.some(word => wordsInMessage.includes(word.toLowerCase()))) {
            await message.delete();
            await threadChannel.send({ embeds: [warningEmbed] });
        }


        if (mpFields.some(field => wordsInMessage.includes(field.toLowerCase()))) {
            const reportChannel = client.channels.cache.get(reportChannelId);
            await message.delete();
            await threadChannel.send({ content: mpWarningMessage });
            await reportChannel.send({
                content: `**Message supprimé dans le thread** <#${threadChannel.id}>`,
                embeds: [
                    new EmbedBuilder()
                        .setTitle('Message supprimé')
                        .setColor(0x2B2D31)
                        .setDescription(`Un message a été supprimé dans le thread <#${threadChannel.id}>`)
                        .addFields(
                            { name: 'Auteur', value: `<@${user.id}>`, inline: true },
                            { name: 'Message', value: message.content, inline: true }
                        )
                        .setFooter({ text: `ID du message: ${message.id}` })
                ]
            });
        }

    } catch (error) {
        console.log(`[ERROR] ${error}`);
    }

};
