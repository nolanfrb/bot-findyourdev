const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('post-listing')
        .setDescription('Embed which explains "How to post a listing on Find Your Dev?"')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async run(interaction) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Comment créer une annonce sur Find Your Dev ?')
                .setDescription(
                    'Vous êtes développeur et vous souhaitez proposer vos services ? Suivez ces étapes simples pour créer votre annonce :\n\n' +
                    '1️⃣ **Rendez-vous sur notre formulaire de création d\'annonce :**\n' +
                    '👉 [Créer mon annonce](https://findyourdev.fr/submit-listing/details/)\n\n' +
                    '2️⃣ **Remplissez les informations nécessaires :**\n' +
                    'Décrivez votre service, précisez vos compétences, votre prix et vos délais. Plus votre annonce est claire, plus vous recevrez des commandes adaptées !\n\n' +
                    '3️⃣ **Validez et promouvez votre annonce :**\n' +
                    'Les clients vous contacteront directement via la plateforme.\n\n' +
                    '💡 **Astuce** : Pour garantir la sécurité de vos transactions, utilisez uniquement notre système **Escrow** et restez dans les discussions sécurisées sur **Find Your Dev**.'
                )                
                .setColor(0x2B2D31);

            await interaction.reply({ embeds: [embed]});
        } catch (err) {
            console.error(err);
            await interaction.reply({ content: '⚠️ Une erreur est survenue lors de l\'exécution de cette commande.', ephemeral: true });
        }
    }
};
