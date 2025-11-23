const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('post-mission')
        .setDescription('Embed which explains "How to post a mission on Find Your Dev?"')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async run(interaction) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('Comment créer une mission sur Find Your Dev ?')
                .setDescription(
                    'Vous avez besoin d\'aide pour un projet ou souhaitez trouver un développeur rapidement ? Suivez ces étapes simples pour créer votre mission :\n\n' +
                    '1️⃣ **Rendez-vous sur notre formulaire de création de mission :**\n' +
                    '👉 [Créer ma mission](https://find-your-dev.fr/submit-request/details/)\n\n' +
                    '2️⃣ **Remplissez les informations nécessaires :**\n' +
                    'Décrivez votre projet, précisez vos besoins, votre budget et vos délais. Plus votre demande est claire, plus vous recevrez des propositions adaptées !\n\n' +
                    '3️⃣ **Validez et attendez les réponses :**\n' +
                    'Nos développeurs partenaires vous contacteront directement via la plateforme.\n\n' +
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
