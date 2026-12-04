
const fs = require("fs-extra");
const path = require("path");

const CREATOR = "ᏝᏬᏨᎥᎰᎬᏒ ᎷᎾᏒᏁᎨᏁᎶᏕᎿᎯᏒ";
const BOT = "𝑺𝑯𝑨𝑲𝑰𝑹 𝑮𝑶𝑨𝑻𝑩𝑶𝑻";
const LINE = "━━━━━━━━━━━━━━━━━━━━━━";

function header(title) {
  return `          ☾ 𝐋𝐔𝐂𝐈𝐅𝐄𝐑 ☽
${LINE}
       𖤐 ${BOT}
       『 ${title} 』
${LINE}

`;
}

function footer() {
  return `
${LINE}

          𖤐 𝑪𝑹𝑬́𝑨𝑻𝑬𝑼𝑹 𖤐

       ${CREATOR}

       『 𝑳𝑼𝑪𝑰𝑭𝑬𝑹 𝑺𝒀𝑺𝑻𝑬𝑴 』
`;
}

module.exports = {
  config: {
    name: "prefix",
    aliases: ["pre"],
    version: "2.0.0",
    author: CREATOR,
    countDown: 10,
    role: 0,
    description: {
      fr: "𖤐 Afficher et modifier le préfixe du bot"
    },
    category: "system",
    guide: {
      fr: "{pn} : afficher les préfixes\n{pn} <nouveau> : modifier le préfixe du groupe\n{pn} <nouveau> -g : modifier le préfixe global\n{pn} reset : réinitialiser le préfixe\n{pn} refresh : actualiser le préfixe"
    }
  },

  onStart: async function ({
    message, role, args, commandName,
    event, threadsData, usersData
  }) {
    const globalPrefix = global.GoatBot.config.prefix;
    const userName = await usersData.getName(event.senderID) || "Utilisateur";

    const getThreadPrefix = async () =>
      await threadsData.get(event.threadID, "data.prefix") || globalPrefix;

    const panel = async (title, global, chat, extra = "") => {
      return message.reply({
        body:
          header("⛧ 𝑷𝑹𝑬𝑭𝑰𝑿 𝑺𝒀𝑺𝑻𝑬𝑴 ⛧") +
          `╭─『 𖤐 𝑼𝑻𝑰𝑳𝑰𝑺𝑨𝑻𝑬𝑼𝑹 』
┃ ◈ ${userName}
╰────────────────────

╭─『 ☾ 𝑺𝒀𝑺𝑻𝑬𝑴 𝑰𝑵𝑭𝑶 ☾ 』
┃
┃ ⛧ 𝑺𝒕𝒂𝒕𝒖𝒕 :
┃ ➺ ${title}
┃
┃ 🌐 𝑷𝒓𝒆́𝒇𝒊𝒙𝒆 𝒈𝒍𝒐𝒃𝒂𝒍 :
┃ ➺ 『 ${global} 』
┃
┃ 💬 𝑷𝒓𝒆́𝒇𝒊𝒙𝒆 𝒅𝒖 𝒈𝒓𝒐𝒖𝒑𝒆 :
┃ ➺ 『 ${chat} 』
┃
╰────────────────────

⛧ 𝑨𝒊𝒅𝒆 :
➺ ${chat}help
${extra}` +
          footer(),
        mentions: [{ id: event.senderID, tag: userName }]
      });
    };

    // AFFICHAGE DES PRÉFIXES
    if (!args[0]) {
      const threadPrefix = await getThreadPrefix();

      return panel(
        "Informations disponibles",
        globalPrefix,
        threadPrefix
      );
    }

    // RÉINITIALISATION
    if (args[0].toLowerCase() === "reset") {
      await threadsData.set(event.threadID, null, "data.prefix");

      return panel(
        "Préfixe du groupe réinitialisé avec succès",
        globalPrefix,
        globalPrefix
      );
    }

    // ACTUALISATION
    if (args[0].toLowerCase() === "refresh") {
      try {
        const threadID = event.threadID;

        if (threadsData.cache && threadsData.cache[threadID]) {
          delete threadsData.cache[threadID].data?.prefix;
        }

        const refreshed = await getThreadPrefix();

        return panel(
          "Préfixe actualisé avec succès",
          globalPrefix,
          refreshed
        );
      } catch (error) {
        return message.reply(
          header("𝑬𝑹𝑹𝑬𝑼𝑹") +
          "⛧ Impossible d'actualiser le préfixe." +
          footer()
        );
      }
    }

    const newPrefix = args[0];
    const setGlobal = args[1] === "-g";

    if (newPrefix.length > 10) {
      return message.reply(
        header("𝑬𝑹𝑹𝑬𝑼𝑹") +
        "⛧ Le préfixe ne doit pas dépasser 10 caractères." +
        footer()
      );
    }

    if (setGlobal && role < 2) {
      return message.reply(
        header("𝑨𝑪𝑪𝑬̀𝑺 𝑹𝑬𝑭𝑼𝑺𝑬́") +
        "⛧ Permission administrateur du bot requise." +
        footer()
      );
    }

    const current = setGlobal
      ? globalPrefix
      : await getThreadPrefix();

    let confirm = header("𝑪𝑶𝑵𝑭𝑰𝑹𝑴𝑨𝑻𝑰𝑶𝑵");

    confirm += `╭─『 ⛧ MODIFICATION ${setGlobal ? "GLOBALE" : "DU GROUPE"} 』
┃
┃ ◈ Ancien préfixe :
┃ ➺ 『 ${current} 』
┃
┃ ◈ Nouveau préfixe :
┃ ➺ 『 ${newPrefix} 』
┃
╰────────────────────

𖤐 Réagis à ce message pour confirmer.
⛧ Seul l'auteur de la demande peut confirmer.`;

    confirm += footer();

    return message.reply(confirm, (err, info) => {
      if (err) return;

      global.GoatBot.onReaction.set(info.messageID, {
        author: event.senderID,
        newPrefix,
        setGlobal,
        commandName
      });
    });
  },

  onReaction: async function ({
    message, event, Reaction, threadsData, usersData
  }) {
    const { author, newPrefix, setGlobal } = Reaction;

    if (event.userID !== author) return;

    const userName =
      await usersData.getName(event.userID) || "Utilisateur";

    if (setGlobal) {
      try {
        const configPath = global.client.dirConfig ||
          path.join(process.cwd(), "config.json");

        const oldPrefix = global.GoatBot.config.prefix;

        global.GoatBot.config.prefix = newPrefix;

        try {
          fs.writeFileSync(
            configPath,
            JSON.stringify(global.GoatBot.config, null, 2)
          );
        } catch (error) {
          global.GoatBot.config.prefix = oldPrefix;
          throw error;
        }

        return message.reply(
          header("𝑷𝑹𝑬́𝑭𝑰𝑿 𝑴𝑶𝑫𝑰𝑭𝑰𝑬́") +
          `╭─『 ♛ 𝑮𝑳𝑶𝑩𝑨𝑳 』
┃
┃ ◈ Nouveau préfixe :
┃ ➺ 『 ${newPrefix} 』
┃
┃ ◈ Modifié par :
┃ ➺ ${userName}
┃
╰────────────────────` +
          footer()
        );
      } catch (error) {
        return message.reply(
          header("𝑬𝑪𝑯𝑬𝑪 𝑫𝑬 𝑺𝑨𝑼𝑽𝑬𝑮𝑨𝑹𝑫𝑬") +
          "⛧ Impossible d'enregistrer le préfixe global." +
          footer()
        );
      }
    }

    try {
      await threadsData.set(
        event.threadID,
        newPrefix,
        "data.prefix"
      );

      return message.reply(
        header("𝑷𝑹𝑬́𝑭𝑰𝑿 𝑴𝑶𝑫𝑰𝑭𝑰𝑬́") +
        `╭─『 ☾ 𝑮𝑹𝑶𝑼𝑷𝑬 』
┃
┃ ◈ Nouveau préfixe :
┃ ➺ 『 ${newPrefix} 』
┃
┃ ◈ Modifié par :
┃ ➺ ${userName}
┃
╰────────────────────` +
        footer()
      );
    } catch (error) {
      return message.reply(
        header("𝑬𝑹𝑹𝑬𝑼𝑹 𝑩𝑨𝑵𝑫𝑬 𝑫𝑬 𝑫𝑶𝑵𝑵𝑬́𝑬𝑺") +
        "⛧ Impossible de sauvegarder le préfixe du groupe." +
        footer()
      );
    }
  },

  onChat: async function ({
    event, message, threadsData, usersData
  }) {
    const trigger = event.body?.toLowerCase().trim();

    if (!["prefix", "ňč", "nøøbcore"].includes(trigger)) return;

    const userName =
      await usersData.getName(event.senderID) || "Utilisateur";

    const globalPrefix = global.GoatBot.config.prefix;

    const threadPrefix =
      await threadsData.get(event.threadID, "data.prefix") ||
      globalPrefix;

    return message.reply({
      body:
        header("⛧ 𝑷𝑹𝑬𝑭𝑰𝑿 𝑺𝒀𝑺𝑻𝑬𝑴 ⛧") +
        `╭─『 𖤐 𝑼𝑻𝑰𝑳𝑰𝑺𝑨𝑻𝑬𝑼𝑹 』
┃ ◈ ${userName}
╰────────────────────

╭─『 ☾ 𝑺𝒀𝑺𝑻𝑬𝑴 𝑰𝑵𝑭𝑶 ☾ 』
┃
┃ 🌐 𝑷𝒓𝒆́𝒇𝒊𝒙𝒆 𝒈𝒍𝒐𝒃𝒂𝒍 :
┃ ➺ 『 ${globalPrefix} 』
┃
┃ 💬 𝑷𝒓𝒆́𝒇𝒊𝒙𝒆 𝒅𝒖 𝒈𝒓𝒐𝒖𝒑𝒆 :
┃ ➺ 『 ${threadPrefix} 』
┃
╰────────────────────

⛧ Pour voir les commandes :
➺ ${threadPrefix}help` +
        footer(),
      mentions: [{ id: event.senderID, tag: userName }]
    });
  }
};
