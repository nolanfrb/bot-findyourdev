require("colors");
const { EmbedBuilder } = require("discord.js");
const { developersId, ServerId } = require("../../../config.json");
const mConfig = require("../../messageConfig.json");
const getButtons = require("../../utils/getButtons");
const client = require("../../system/client");

module.exports = async (interaction) => {
    if (!interaction.isButton() || interaction.customId.includes("*")) return;
    const buttons = getButtons();

    const { customId, member, guildId, guild, message, user } = interaction;

    try {
        let identifier = customId.split("_")[0];
        const buttonObject = buttons.find((button) => button.customId === identifier);
        if (!buttonObject) return;

        await buttonObject.run(interaction);
    } catch (err) {
        console.log("[ERROR]".red + "Error in your buttonValidator.js file:");
        console.log(err);
    };
};