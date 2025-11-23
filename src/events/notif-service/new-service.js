const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  Guild,
} = require("discord.js");
const client = require("../../system/client");
const NotifSchema = require("../../schemas/notif-schema");
const GuildSchema = require("../../schemas/guild-schema");
const { htmlToText } = require("html-to-text");

const messageCache = new Map();
const CACHE_TIMEOUT = 60000; // 1 minute
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function sendChannelMessage(channel, embed, row, serviceRoleId) {
  await channel.send({ embeds: [embed], components: [row] });

  if (serviceRoleId) {
    const ping = await channel.send(`<@&${serviceRoleId}>`);
    await delay(1000);
    await ping.delete();
  }
}

module.exports = async arg => {
  const {
    listing_id,
    listing_title,
    listing_desc,
    listing_price,
    listing_url,
    seller_discord_id,
  } = arg;
  if (
    !listing_id ||
    !listing_title ||
    !seller_discord_id ||
    !listing_desc ||
    !listing_price ||
    !listing_url
  ) {
    console.log("[ERROR] Missing listing data");
    return;
  }

  try {
    const existingListing = await NotifSchema.findOne({ listing_id });
    if (existingListing) return;

    await new NotifSchema({
      listing_id,
      listing_title,
      listing_desc,
      listing_price,
      listing_url,
      seller_discord_id,
      type: "listing",
      timestamp: new Date(),
    }).save();

    const fydIcon =
      "https://cdn.discordapp.com/attachments/727894582494363735/1318251653727653919/fydjaune2.png?ex=6761a506&is=67605386&hm=55b50f7e29fdbb033a1160f6129575d87245b7ee4751783153f66b79ca7d3191&";
    const listing_desc_text = htmlToText(listing_desc);

    const embed = new EmbedBuilder()
      .setColor(0x2b2d31)
      .setTitle(listing_title)
      .setURL(listing_url)
      .setAuthor({ name: "Un nouveau service a été publié", iconURL: fydIcon })
      .addFields(
        {
          name: "💼 Le service proposé : ",
          value: `${listing_desc_text.substring(
            0,
            500
          )}...\n\n[Plus de détail](${listing_url})\n`,
        },
        { name: "💰 Rémunération : ", value: `A partir de ${listing_price} €` },
        {
          name: "Rappel : Pour votre sécurité 🔐 , veillez à garder les discussions et paiements au sein de notre site.",
          value: " ",
        }
      );

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("Voir tous les services")
        .setURL("https://find-your-dev.fr/services/")
        .setStyle(ButtonStyle.Link),
      new ButtonBuilder()
        .setLabel("Voir le service")
        .setURL(listing_url)
        .setStyle(ButtonStyle.Link),
      new ButtonBuilder()
        .setCustomId(`contact_${listing_id}`)
        .setLabel("Contacter")
        .setStyle(ButtonStyle.Danger)
    );

    // Récupération des serveurs
    const guilds = await GuildSchema.find().lean();
    if (!guilds?.length) {
      console.log("[INFO] No service channels configured.");
      return;
    }
    for (const config of guilds) {
      const channelId = String(config.new_service_channel);

      try {
        const channel = await client.channels.fetch(channelId).catch(() => {
          const guild = GuildSchema.updateOne(
            { guild_id: config.guild_id },
            { $set: { new_service_channel: null } }
          );
          throw new Error(`Channel not found: ${channelId}`);
        });

        await sendChannelMessage(
          channel,
          embed,
          row,
          config.notification_roles?.services
        );
      } catch (error) {
        console.error(
          `Error processing channel (${channelId}): ${error.message}`
        );
      }
    }
  } catch (error) {
    console.error(`[ERROR] ${error.message}`, error);
  }
};
