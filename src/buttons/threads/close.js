const client = require("../../system/client");
const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");
const { threadChannelId, whitelist } = require("../../../config.json");

const ThreadsSchema = require("../../schemas/threads-schema");

function hasPermission(member, thread) {
  if (whitelist[member.id]) return true;
  return (
    member.id === thread.buyer_discord_id ||
    member.id === thread.seller_discord_id
  );
}

module.exports = {
  customId: "thread.close",

  run: async interaction => {
    await interaction.deferReply();
    try {
      const { channel: threadChannel, guildId, member, user } = interaction;

      if (!threadChannel.isThread())
        return interaction.editReply({
          content: "⚠️ Ceci n'est pas un fil de discussion",
        });

      if (threadChannel.parentId !== threadChannelId)
        return interaction.editReply({
          content: "⚠️ Ceci n'est pas un fil de discussion valide",
        });

      const thread = await ThreadsSchema.findOne({
        thread_url: threadChannel.url,
      });

      if (!thread)
        return interaction.editReply({
          content: "⚠️ Ce fil de discussion n'existe pas",
        });

      if (!hasPermission(member, thread))
        return interaction.editReply({
          content: "⚠️ Vous ne faites pas partie de ce fil de discussion",
        });

      const embed = new EmbedBuilder()
        .setTitle("Confirmation de fermeture")
        .setDescription(
          "Êtes-vous sûr de vouloir fermer ce fil de discussion ?"
        )
        .setColor(0x2b2d31);

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("thread.closeconfirm")
          .setLabel("Confirmer")
          .setEmoji("✅")
          .setStyle(ButtonStyle.Danger),
        new ButtonBuilder()
          .setCustomId("close")
          .setLabel("Annuler")
          .setEmoji("❌")
          .setStyle(ButtonStyle.Secondary)
      );

      await interaction.editReply({ embeds: [embed], components: [row] });
    } catch (err) {
      console.error(err);
      interaction.reply({ content: "⚠️ Une erreur est survenue" });
    }
  },
};
