const client = require("../../system/client");
const { ServerId } = require("../../../config.json");

const createthread = require("../../events/createthread/createthread");
const NotifSchema = require("../../schemas/notif-schema");

module.exports = {
    customId: "contact",

    run: async (interaction) => {
        try {
            const id = parseInt(interaction.customId.split("_")[1]);
            const data = await NotifSchema.findOne({ listing_id: id });

            if (!data) {
                return interaction.reply({
                    content: "Les informations nécessaires ne sont pas disponibles.",
                    ephemeral: true,
                });
            }

            const { seller_discord_id, listing_title, listing_url } = data;
            const { user } = interaction;

            const targetGuild = client.guilds.cache.get(ServerId);
            if (!targetGuild) {
                return interaction.reply({
                    content: "Le serveur n'est pas accessible pour le moment. Veuillez réessayer plus tard.",
                    ephemeral: true,
                });
            }

            const memberInGuild = await targetGuild.members.fetch(user.id).catch(() => null);
            const sellerInGuild = await targetGuild.members.fetch(seller_discord_id).catch(() => null);

            if (!sellerInGuild) {
                return interaction.reply({
                    content: "Le vendeur n'est pas membre du serveur.",
                    ephemeral: true,
                });
            }
            if (!memberInGuild) {
                const inviteLink = "https://discord.gg/swPrYQXu6K";
                return interaction.reply({
                    content: `Vous devez rejoindre notre serveur pour continuer : [Rejoindre le serveur](${inviteLink})`,
                    ephemeral: true,
                });
            }
            if (data.type == "request") {
                if (!memberInGuild.roles || !memberInGuild.roles.cache) {
                    return interaction.reply({
                        content: "Impossible de vérifier vos rôles pour le moment. Veuillez réessayer plus tard.",
                        ephemeral: true,
                    });
                }

                if (!memberInGuild.roles.cache.some(role => role.name === "Prestataire")) {
                    return interaction.reply({
                        content: "Vous n'êtes pas vendeur sur Find Your Dev, vous devez avoir au minimum une annonce en ligne pour contacter un client.\nVous pouvez commencer à vendre vos services en créant une annonce sur notre site : [Créer une annonce](https://find-your-dev.fr/submit-listing/details/)",
                        ephemeral: true,
                    });
                }
            }
            const threadUrl = await createthread({
                buyer_discord_id: user.id,
                seller_discord_id,
                listing_title,
                listing_link: listing_url,
                listing_payment_link: listing_url,
            });

            if (!threadUrl) {
                return interaction.reply({
                    content: "⚠️ Une erreur est survenue lors de la création du fil de discussion.",
                    ephemeral: true,
                });
            }

            return interaction.reply({
                content: `Le fil de discussion est disponible ici : [accéder au fil](${threadUrl})`,
                ephemeral: true,
            });
        } catch (err) {
            console.error("[ERROR] Une erreur est survenue dans la commande contact :", err);
            interaction.reply({
                content: "⚠️ Une erreur est survenue lors du traitement de votre demande.",
                ephemeral: true,
            });
        }
    },
};