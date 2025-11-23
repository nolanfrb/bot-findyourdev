const client = require("../../system/client");
const ThreadsSchema = require('../../schemas/threads-schema');
const { EmbedBuilder } = require("discord.js");

const INACTIVITY_TIMEOUT = 24 * 60 * 60 * 1000;
const CLOSE_AFTER_WARNING = 7 * 24 * 60 * 60 * 1000;
const CHECK_INTERVAL = 30 * 60 * 1000;

async function sendWarning(thread, type) {
    try {
        const threadData = await ThreadsSchema.findOne({ thread_url: thread.url });
        if (!threadData) return;

        const messages = {
            inactivite: `⚠️ Nous avons remarqué une inactivité prolongée dans ce thread.\n Pour votre sécurité, si vous avez continuer la discussion en MP rappellez-vous que les messages privés ne sont pas **sécurisés**. Veuillez continuer la discussion **dans ce thread** pour éviter les arnaques \n\n Si vous avez terminé la discussion vous pouvez fermer le thread en cliquant sur le bouton "Fermer". \n\n<@${threadData.buyer_discord_id}> <@${threadData.seller_discord_id}>`
        };

        await thread.send(messages[type]);

        await ThreadsSchema.findOneAndUpdate(
            { thread_url: thread.url },
            { warning_sent_at: new Date() }
        );
    } catch (error) {
        console.error(`Erreur lors de l'envoi du message dans le thread ${thread.id}:`, error);
    }
}

async function archiveThread(thread) {
    try {
        const threadData = await ThreadsSchema.findOne({ thread_url: thread.url });
        if (!threadData) return;

        const inactivityEmbed = new EmbedBuilder()
            .setTitle('Discussion fermée')
            .setDescription('Ce thread a été archivé car il était inactif depuis trop longtemps.')
            .setColor(0x2B2D31);

        await thread.send({ embeds: [inactivityEmbed] });
        await ThreadsSchema.findOneAndDelete({ thread_url: thread.url });
        await thread.setLocked(true);
        await thread.setArchived(true);
    } catch (error) {
        console.error(`Erreur lors de l'archivage du thread ${thread.id}:`, error);
    }
}

async function checkInactiveThreads() {
    const now = new Date();

    const threads = await ThreadsSchema.find({
        $or: [
            {
                warning_sent_at: {
                    $ne: null,
                    $lt: new Date(now - CLOSE_AFTER_WARNING)
                }
            },
            {
                warning_sent_at: null,
                last_message_time: {
                    $lt: new Date(now - INACTIVITY_TIMEOUT)
                }
            }
        ]
    });

    for (const threadData of threads) {
        const threadId = threadData.thread_url.split('/').pop();
        const thread = await client.channels.fetch(threadId).catch(() => null);
        if (!thread) continue;

        if (threadData.warning_sent_at) {
            const timeSinceWarning = now - new Date(threadData.last_message_time);
            if (timeSinceWarning > CLOSE_AFTER_WARNING) {
                await archiveThread(thread);
            }
        } else {
            await sendWarning(thread, 'inactivite');
        }
    }
}

client.on("messageCreate", async message => {
    if (!message.channel.isThread() || message.author.bot) return;

    await ThreadsSchema.findOneAndUpdate(
        { thread_url: message.channel.url },
        {
            last_message_time: new Date(),
        }
    );
});

module.exports = async () => {
    setInterval(checkInactiveThreads, CHECK_INTERVAL);
};