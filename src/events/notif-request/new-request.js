const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  SnowflakeUtil,
} = require("discord.js");
const client = require("../../system/client");
const NotifSchema = require("../../schemas/notif-schema");
const GuildSchema = require("../../schemas/guild-schema");
const pLimit = require("p-limit");
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const { htmlToText } = require("html-to-text");

async function sendChannelMessages(
  channel,
  mainEmbed,
  buttons,
  tutoEmbed,
  missionRow,
  missionRoleId
) {
  const nonce = SnowflakeUtil.generate().toString();
  await channel.send({
    embeds: [mainEmbed],
    components: [buttons],
    enforceNonce: true,
    nonce: nonce,
  });
  await channel.send({ embeds: [tutoEmbed], components: [missionRow] });

  if (missionRoleId) {
    const ping = await channel.send(`<@&${missionRoleId}>`);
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
    const existingRequest = await NotifSchema.findOne({ listing_id });
    console.log(existingRequest);
    if (existingRequest) return;

    await new NotifSchema({
      listing_id,
      listing_title,
      listing_desc,
      listing_price,
      listing_url,
      seller_discord_id,
      type: "request",
      timestamp: new Date(),
    }).save();

    const indicative_text = listing_price < 10 ? "(à définir)" : "(indicatif)";
    const fydIcon =
      "https://cdn.discordapp.com/attachments/727894582494363735/1318251653727653919/fydjaune2.png?ex=6761a506&is=67605386&hm=55b50f7e29fdbb033a1160f6129575d87245b7ee4751783153f66b79ca7d3191&";

    const listing_desc_text = htmlToText(listing_desc);

    const mainEmbed = new EmbedBuilder()
      .setColor(0x2b2d31)
      .setTitle(listing_title)
      .setURL(listing_url)
      .setAuthor({
        name: "Une nouvelle demande de développeur a été publiée",
        iconURL: fydIcon,
      })
      .addFields(
        {
          name: "La mission proposée : ",
          value: `${listing_desc_text.substring(
            0,
            500
          )}...\n\n[Plus de détail](${listing_url})\n`,
        },
        {
          name: "💰 Rémunération : ",
          value: `${listing_price} € ${indicative_text}`,
        },
        {
          name: "Rappel : Pour votre sécurité 🔐 , veillez à garder les discussions et paiements au sein de notre site.",
          value: " ",
        }
      );

    const tutoEmbed = new EmbedBuilder()
      .setColor(0x2b2d31)
      .setTitle("Créer une mission")
      .setDescription(
        "\n\nPubliez votre demande de développeur dès maintenant sur notre plateforme !\n\n👇 Cliquez sur le bouton ci-dessous pour créer votre mission."
      );

    const buttons = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("Voir toutes les missions")
        .setURL("https://findyourdev.fr/requests/")
        .setStyle(ButtonStyle.Link),
      new ButtonBuilder()
        .setLabel("Prendre la mission")
        .setURL(listing_url)
        .setStyle(ButtonStyle.Link),
      new ButtonBuilder()
        .setCustomId(`contact_${listing_id}`)
        .setLabel("Contacter")
        .setStyle(ButtonStyle.Danger)
    );

    const missionRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("Créer une mission")
        .setURL("https://findyourdev.fr/submit-request/details/")
        .setStyle(ButtonStyle.Link)
    );

    const guilds = await GuildSchema.find().lean();
    if (!guilds?.length) {
      console.log("[INFO] No request channels configured.");
      return;
    }

    for (const config of guilds) {
      const channelId = String(config.new_request_channel);
      try {
        const channel = await client.channels.fetch(channelId).catch(() => {
          GuildSchema.updateOne(
            { guild_id: config.guild_id },
            { $set: { new_request_channel: null } }
          );
          throw new Error(`Channel not found: ${channelId}`);
        });
        await sendChannelMessages(
          channel,
          mainEmbed,
          buttons,
          tutoEmbed,
          missionRow,
          config.notification_roles?.missions
        );
      } catch (error) {
        console.error(
          `Error processing channel (${channelId}): ${error.message}`
        );
      }
    }
  } catch (error) {
    console.error(`[ERROR] ${error.message}`);
  }
};
