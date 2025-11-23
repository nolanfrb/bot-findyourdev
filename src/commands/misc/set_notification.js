const { SlashCommandBuilder, ChannelType } = require('discord.js');
const GuildSchema = require('../../schemas/guild-schema');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('set_notification')
        .setDescription('Configurer les rôles et les salons pour les notifications')
        .addSubcommand(subcommand =>
            subcommand
                .setName('roles')
                .setDescription('Configurer les rôles pour les notifications')
                .addRoleOption(option =>
                    option
                        .setName('recherches')
                        .setDescription('Rôle pour les nouvelles recherches')
                        .setRequired(false)
                )
                .addRoleOption(option =>
                    option
                        .setName('services')
                        .setDescription('Rôle pour les nouveaux services')
                        .setRequired(false)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('channels')
                .setDescription('Configurer les salons pour les notifications')
                .addChannelOption(option =>
                    option
                        .setName('recherches')
                        .setDescription('Salon pour les recherches')
                        .setRequired(false)
                        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
                )
                .addChannelOption(option =>
                    option
                        .setName('services')
                        .setDescription('Salon pour les services')
                        .setRequired(false)
                        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('disable')
                .setDescription('Désactiver les notifications')
        ),

    async run(interaction) {
        try {
            await interaction.deferReply({ ephemeral: true });
            const subcommand = interaction.options.getSubcommand();
            const guildId = interaction.guild.id;

            let guildConfig = await GuildSchema.findOne({ guild_id: guildId });

            handleNotificationConfig(interaction, subcommand, guildId, guildConfig);
        } catch (error) {
            console.error('Erreur lors de la configuration des notifications :', error);
            await interaction.editReply({
                content: '⚠️ Une erreur est survenue lors de la configuration des notifications.',
            });
        }
    },
};

/**
 * Gère les commandes de configuration des notifications
 * @param {Object} interaction - L'interaction Discord
 * @param {string} subcommand - La sous-commande ('roles', 'channels', 'disable')
 * @param {string} guildId - L'ID du serveur
 * @param {Object} guildConfig - La configuration existante du serveur (ou null)
 * @returns {Promise<void>}
 */
async function handleNotificationConfig(interaction, subcommand, guildId, guildConfig) {
    switch (subcommand) {
        case 'roles':
            await configureRoles(interaction, guildId, guildConfig);
            break;
        case 'channels':
            await configureChannels(interaction, guildId, guildConfig);
            break;
        case 'disable':
            await disableNotifications(interaction, guildConfig);
            break;
        default:
            await interaction.editReply({
                content: '⚠️ Sous-commande inconnue.',
            });
    }
}

/**
 * Configure les rôles de notification
 * @param {Object} interaction - L'interaction Discord
 * @param {string} guildId - L'ID du serveur
 * @param {Object} guildConfig - La configuration existante du serveur (ou null)
 * @returns {Promise<void>}
 */
async function configureRoles(interaction, guildId, guildConfig) {
    const missionRole = interaction.options.getRole('recherches');
    const serviceRole = interaction.options.getRole('services');

    const notificationRoles = {
        missions: missionRole?.id || null,
        services: serviceRole?.id || null,
    };

    await saveGuildConfig(guildId, guildConfig, { notification_roles: notificationRoles });

    await interaction.editReply({
        content: generateConfigMessage(
            'rôles',
            {
                'Recherches': missionRole?.id ? `<@&${missionRole.id}>` : null,
                'Services': serviceRole?.id ? `<@&${serviceRole.id}>` : null
            }
        )
    });
}

/**
 * Génère un message de confirmation adapté aux éléments configurés
 * @param {string} type - Le type d'élément configuré ('rôles', 'salons', etc.)
 * @param {Object} items - Un objet avec les noms des éléments comme clés et leurs valeurs (ou null si non configurés)
 * @returns {string} Le message formaté
 */
function generateConfigMessage(type, items) {
    const configuredItems = Object.entries(items).filter(([_, value]) => value !== null);

    if (configuredItems.length === 0) {
        return `Aucun ${type} n'a été configuré.`;
    }

    const itemsList = configuredItems
        .map(([name, value]) => `- ${name} : ${value}`)
        .join('\n');

    if (configuredItems.length === 1) {
        const [name] = configuredItems[0];
        return `Le ${type.slice(0, -1)} de ${name.toLowerCase()} a été configuré :\n${itemsList}`;
    } else {
        return `Les ${type} ont été configurés :\n${itemsList}`;
    }
}

/**
 * Configure les salons de notification
 * @param {Object} interaction - L'interaction Discord
 * @param {string} guildId - L'ID du serveur
 * @param {Object} guildConfig - La configuration existante du serveur (ou null)
 * @returns {Promise<void>}
 */
async function configureChannels(interaction, guildId, guildConfig) {
    const missionChannel = interaction.options.getChannel('recherches');
    const serviceChannel = interaction.options.getChannel('services');

    const updateData = guildConfig
        ? {
            notification_channels: {
                missions: missionChannel?.id || null,
                services: serviceChannel?.id || null,
            }
        }
        : {
            guild_id: guildId,
            new_service_channel: serviceChannel?.id || null,
            new_request_channel: missionChannel?.id || null,
        };

    await saveGuildConfig(guildId, guildConfig, updateData);

    await interaction.editReply({
        content: generateConfigMessage(
            'salons',
            {
                'Recherches': missionChannel?.id ? `<#${missionChannel.id}>` : null,
                'Services': serviceChannel?.id ? `<#${serviceChannel.id}>` : null
            }
        )
    });
}

/**
 * Désactive les notifications
 * @param {Object} interaction - L'interaction Discord
 * @param {Object} guildConfig - La configuration existante du serveur
 * @returns {Promise<void>}
 */
async function disableNotifications(interaction, guildConfig) {
    if (!guildConfig) {
        return interaction.editReply({
            content: '⚠️ Aucune configuration trouvée pour ce serveur.',
        });
    }

    guildConfig.notification_roles = null;
    guildConfig.new_service_channel = null;
    guildConfig.new_request_channel = null;
    await guildConfig.save();

    await interaction.editReply({
        content: 'Les notifications ont été désactivées.',
    });
}

/**
 * Sauvegarde la configuration du serveur
 * @param {string} guildId - L'ID du serveur
 * @param {Object} guildConfig - La configuration existante du serveur (ou null)
 * @param {Object} updateData - Les données à mettre à jour
 * @returns {Promise<Object>} La configuration mise à jour
 */
async function saveGuildConfig(guildId, guildConfig, updateData) {
    if (guildConfig) {
        Object.assign(guildConfig, updateData);
        await guildConfig.save();
        return guildConfig;
    } else {
        const newConfig = new GuildSchema({
            guild_id: guildId,
            ...updateData
        });
        await newConfig.save();
        return newConfig;
    }
}