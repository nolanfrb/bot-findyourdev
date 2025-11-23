const client = require("../../system/client");
const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require("discord.js")
const { callCategoryId } = require("../../../config.json");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("call")
        .setNameLocalizations({
            fr: "appel"
        })
        .setDescription("Manage calls")
        .setDescriptionLocalizations({
            fr: "Gère les appels"
        })
        .addSubcommand((subcommand) => subcommand
            .setName("create")
            .setNameLocalizations({
                fr: "créer"
            })
            .setDescription("Creates a call with another member")
            .setDescriptionLocalizations({
                fr: "Crée un appel avec un autre membre"
            })
            .addUserOption(option => option
                .setName('member')
                .setDescription("The member to call")
                .setDescriptionLocalizations({
                    fr: "Le membre à appeler"
                })
                .setRequired(true)
            )
        )
        .addSubcommand((subcommand) => subcommand
            .setName("add")
            .setNameLocalizations({
                fr: "ajouter"
            })
            .setDescription("Adds a member to the call")
            .setDescriptionLocalizations({
                fr: "Ajoute un membre à l'appel"
            })
            .addUserOption(option => option
                .setName('member')
                .setDescription("The member to add to the call")
                .setDescriptionLocalizations({
                    fr: "Le membre à ajouter à l'appel"
                })
                .setRequired(true)
            )
        ),

    async run(interaction) {
        const subCommandName = interaction.options.getSubcommand()

        if (subCommandName === 'create') {
            try {
                const member = await interaction.options.getMember('member');
                if (!member) return interaction.reply('⚠️ Please mention a user to call');

                const callCategory = await client.channels.fetch(callCategoryId);

                const callChannel = await callCategory.guild.channels.create({
                    name: `Appel ${interaction.user.username}`,
                    type: ChannelType.GuildVoice,
                    parent: callCategory.id,
                    permissionOverwrites: [
                        {
                            id: interaction.user.id,
                            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect, PermissionFlagsBits.Speak],
                        },
                        {
                            id: member.id,
                            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect, PermissionFlagsBits.Speak],
                        },
                        {
                            id: interaction.guild.roles.everyone.id,
                            deny: [PermissionFlagsBits.ViewChannel],
                        },
                    ],
                })
                setTimeout(() => {
                    if (callChannel && callChannel.members.size === 0) {
                        callChannel.delete();
                    }
                }, 60000);
                interaction.reply({ content: `📞 Appel créé avec ${member.user}`, ephemeral: true });
            } catch (err) {
                interaction.reply({ content: '⚠️ Une erreur est survenue', ephemeral: true });
                console.error(err);
            }
        } else if (subCommandName === 'add') {
            try {
                const member = await interaction.options.getMember('member');
                if (!member) return interaction.reply({ content: '⚠️ Veuillez mentionner un membre', ephemeral: true });

                const callChannel = interaction.member.voice.channel;
                if (!callChannel) return interaction.reply({ content: '⚠️ Vous devez être dans un vocal pour ajouter un membre', ephemeral: true });

                callChannel.permissionOverwrites.create(member.id, {
                    ViewChannel: true,
                    Connect: true,
                    Speak: true,
                });
                interaction.reply({ content: `📞 ${member.user} a été ajouté à l'appel`, ephemeral: true });
            } catch (err) {
                interaction.reply({ content: '⚠️ Une erreur est survenue', ephemeral: true });
                console.error(err);
            }
        }
    }
}
