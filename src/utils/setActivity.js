const { ActivityType } = require("discord.js");

module.exports = client => {
  client.once("clientReady", () => {
    let toggle = true;

    setInterval(() => {
      const totalMembers = client.guilds.cache.reduce(
        (acc, guild) => acc + guild.memberCount,
        0
      );
      client.user.setPresence({
        activities: [
          {
            name: toggle ? `${totalMembers} personnes` : "findyourdev.fr",
            type: ActivityType.Watching,
          },
        ],
        status: "online",
      });
      toggle = !toggle;
    }, 5000);
  });
};
