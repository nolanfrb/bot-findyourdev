const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");
const { ChannelType, ThreadAutoArchiveDuration } = require("discord.js");
const client = require("../../system/client");
const { threadChannelId, ServerId } = require("../../../config.json");
const ThreadsSchema = require("../../schemas/threads-schema");

const createthread = async arg => {
  const {
    buyer_discord_id,
    seller_discord_id,
    listing_link,
    listing_payment_link,
  } = arg;

  let { listing_title } = arg;

  if (
    !buyer_discord_id ||
    !seller_discord_id ||
    !listing_title ||
    !listing_link ||
    !listing_payment_link
  ) {
    console.log("[ERROR] Missing arguments");
    return null;
  }

  try {
    const existingThread = await ThreadsSchema.findOne({
      $or: [
        { buyer_discord_id, seller_discord_id },
        {
          buyer_discord_id: seller_discord_id,
          seller_discord_id: buyer_discord_id,
        },
      ],
    });

    if (existingThread) {
      return existingThread.thread_url;
    }

    // check if user is on a the guild
    const targetGuild = client.guilds.cache.get(ServerId);
    const sellerInGuild = await targetGuild.members
      .fetch(seller_discord_id)
      .catch(() => null);

    if (!sellerInGuild) {
      console.error("[ERROR] Seller is not a member of the server");
      return null;
    }

    const channel = client.channels.cache.get(threadChannelId);
    if (!channel) {
      console.error("[ERROR] Thread channel ID invalide");
      return null;
    }
    if (listing_title.length > 100) {
      listing_title = "Question par rapport à votre profil";
    }
    const thread = await channel.threads.create({
      name: listing_title,
      autoArchiveDuration: ThreadAutoArchiveDuration.OneWeek,
      type: ChannelType.PrivateThread,
      invitable: false,
    });

    await new ThreadsSchema({
      buyer_discord_id,
      seller_discord_id,
      listing_title,
      listing_link,
      listing_payment_link,
      thread_url: thread.url,
    }).save();

    // await thread.members.add(buyer_discord_id);
    // await thread.members.add(seller_discord_id);
    const content = "<@" + seller_discord_id + "> <@" + buyer_discord_id + ">";
    const embed = new EmbedBuilder()
      .setTitle(`🔒 Discussion privée pour "${listing_title}"`)
      .setDescription(
        "Une nouvelle discussion a été créée entre vous et le développeur."
      )
      .setURL(listing_link)
      .setColor(0x2b2d31)
      .addFields(
        {
          name: "👉 Rappel important :",
          value:
            `- Ne partagez aucune information en message privé.\n` +
            `- N'effectuez **jamais** de paiements via des moyens non sécurisés comme **"PayPal Ami/Proche"**.\n` +
            `- Seules les discussions dans ce thread et les paiements via Find Your Dev sont protégés par notre système **Escrow.**`,
        },
        {
          name: "⚠️ Attention",
          value: `Les transactions en dehors de la plateforme **ne sont pas sécurisées**, et nous ne pourrons pas intervenir en cas de problème.`,
        }
      )
      .setFooter({
        text: "Merci de respecter ces règles pour garantir une expérience sécurisée !",
      })
      .setTimestamp();

    const callButton = new ButtonBuilder()
      .setCustomId("thread.call")
      .setLabel("Appeler")
      .setStyle(ButtonStyle.Primary)
      .setEmoji("📞");

    const closeButton = new ButtonBuilder()
      .setCustomId("thread.close")
      .setLabel("Fermer")
      .setStyle(ButtonStyle.Danger)
      .setEmoji("🔒");

    const reportButton = new ButtonBuilder()
      .setCustomId("thread.report")
      .setLabel("Signaler")
      .setStyle(ButtonStyle.Secondary)
      .setEmoji("🚩");

    const payementButton = new ButtonBuilder()
      .setLabel("Paiement")
      .setURL(listing_link)
      .setStyle(ButtonStyle.Link);

    const row = new ActionRowBuilder().addComponents(
      callButton,
      reportButton,
      closeButton,
      payementButton
    );

    await thread.send({ content: content, embeds: [embed], components: [row] });

    return thread.url; // Retourne l'URL du thread
  } catch (error) {
    console.error(`[ERROR] ${error}`);
    return null;
  }
};

module.exports = createthread;
