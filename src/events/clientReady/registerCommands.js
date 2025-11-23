require("colors");

const commandComparing = require("../../utils/commandComparing");
const getApplicationCommands = require("../../utils/getApplicationCommands");
const getLocalCommands = require("../../utils/getLocalCommands");
const { ServerId } = require("../../../config.json");
const client = require("../../system/client");

/**
 * Supprime toutes les commandes d'application pour un serveur spécifique ou globalement
 * @param {string} guildId - L'ID du serveur (optionnel, si non fourni, réinitialise les commandes globales)
 * @returns {Promise<void>}
 */
async function resetApplicationCommands(guildId = null) {
    try {
        // Récupérer les commandes d'application
        const applicationCommands = await getApplicationCommands(guildId);

        // Récupérer toutes les commandes
        const commands = await applicationCommands.fetch();

        if (commands.size === 0) {
            console.log(`Aucune commande à supprimer ${guildId ? `pour le serveur ${guildId}` : 'globalement'}.`.yellow);
            return;
        }

        // Supprimer chaque commande
        console.log(`Suppression de ${commands.size} commandes ${guildId ? `pour le serveur ${guildId}` : 'globalement'}...`.yellow);

        for (const [id, command] of commands) {
            await applicationCommands.delete(id);
            console.log(`Commande ${command.name} supprimée.`.red);
        }

        console.log(`Toutes les commandes ont été supprimées avec succès ${guildId ? `pour le serveur ${guildId}` : 'globalement'}.`.green);
    } catch (err) {
        console.log("[ERROR]".red + "Erreur lors de la réinitialisation des commandes:");
        console.log(err);
    }
}

module.exports = async () => {
    try {
        const localCommands = getLocalCommands();
        const applicationCommands = await getApplicationCommands();

        for (const localCommand of localCommands) {
            const commandName = localCommand.data.name;
            const existingCommand = await applicationCommands.cache.find((cmd) => cmd.name === commandName);

            if (existingCommand) {
                if (localCommand.deleted) {
                    await applicationCommands.delete(existingCommand.id);
                    console.log(`Application command ${commandName} has been deleted.`.red);
                    continue;
                };

                const differentCommand = commandComparing(localCommand.data, existingCommand);
                if (differentCommand) {
                    await applicationCommands.edit(existingCommand.id, differentCommand);
                    console.log(`Application command ${commandName} has been edited.`.yellow);
                };
            } else {
                if (localCommand.deleted) {
                    console.log(`Application command ${commandName} has been skipped, since property "deleted" is set to "true".`.grey);
                    continue;
                };

                await applicationCommands.create(localCommand.data);
                console.log(`Application command ${commandName} has been registered.`.green);
            };
        };
    } catch (err) {
        console.log("[ERROR]".red + "Error in your registerCommands.js file:");
        console.log(err);
    };
};