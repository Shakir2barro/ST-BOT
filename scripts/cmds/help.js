
const { getPrefix } = global.utils;
const { commands, aliases } = global.GoatBot;

let fonts;
try {
  fonts = require("../../func/font.js");
} catch (error) {
  fonts = {
    bold: t => t,
    sansSerif: t => t,
    monospace: t => t,
    fancy: t => t
  };
}

const CREATOR = "ᏝᏬᏨᎥᎰᎬᏒ ᎷᎾᏒᏁᎨᏁᎶᏕᎿᎯᏒ";
const BOT = "𝑺𝑯𝑨𝑲𝑰𝑹 𝑮𝑶𝑨𝑻𝑩𝑶𝑻";
const LINE = "━━━━━━━━━━━━━━━━━━━━━━";

function titleCase(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function header(subtitle) {
  return `          ☾ 𝐋𝐔𝐂𝐈𝐅𝐄𝐑 ☽
${LINE}
       𖤐 ${BOT}
       『 ${subtitle} 』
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

function categoryName(cat) {
  const names = {
    info: "𝑰𝑵𝑭𝑶𝑹𝑴𝑨𝑻𝑰𝑶𝑵",
    economy: "𝑬𝑪𝑶𝑵𝑶𝑴𝑰𝑬",
    games: "𝑮𝑨𝑴𝑬𝑺",
    game: "𝑮𝑨𝑴𝑬𝑺",
    fun: "𝑫𝑰𝑽𝑬𝑹𝑻𝑰𝑺𝑺𝑬𝑴𝑬𝑵𝑻",
    admin: "𝑨𝑫𝑴𝑰𝑵𝑰𝑺𝑻𝑹𝑨𝑻𝑰𝑶𝑵",
    utility: "𝑼𝑻𝑰𝑳𝑰𝑻𝑨𝑰𝑹𝑬𝑺",
    tools: "𝑶𝑼𝑻𝑰𝑳𝑺",
    media: "𝑴𝑬𝑫𝑰𝑨",
    ai: "𝑰𝑵𝑻𝑬𝑳𝑳𝑰𝑮𝑬𝑵𝑪𝑬 𝑨𝑹𝑻𝑰𝑭𝑰𝑪𝑰𝑬𝑳𝑳𝑬"
  };
  return names[cat.toLowerCase()] || `𝑨𝑼𝑻𝑹𝑬𝑺 : ${cat.toUpperCase()}`;
}

module.exports = {
  config: {
    name: "help",
    aliases: ["menu", "aide"],
    version: "4.0.0",
    author: CREATOR,
    countDown: 5,
    role: 0,
    description: {
      fr: "𖤐 Menu de commandes Lucifer Dark Royal"
    },
    category: "info",
    guide: {
      fr: "{pn} : menu principal\n{pn} <commande> : détails d'une commande\n{pn} basics : commandes essentielles\n{pn} search <mot> : rechercher une commande"
    }
  },

  onStart: async function ({ message, args, event, role }) {
    const prefix = getPrefix(event.threadID);
    const arg = args[0]?.toLowerCase();

    const allCommands = [];
    const seen = new Set();

    for (const [name, cmd] of commands) {
      if (!cmd || !cmd.config) continue;
      if ((cmd.config.role || 0) > role) continue;

      if (!seen.has(name)) {
        seen.add(name);
        allCommands.push(cmd);
      }
    }

    allCommands.sort((a, b) =>
      a.config.name.localeCompare(b.config.name)
    );

    // MENU PRINCIPAL
    if (!arg || arg === "all") {
      const categorized = {};

      for (const cmd of allCommands) {
        const cat = cmd.config.category || "other";
        if (!categorized[cat]) categorized[cat] = [];
        categorized[cat].push(cmd.config.name);
      }

      const sortedCats = Object.keys(categorized).sort();

      let msg = header("𝑪𝑶𝑴𝑴𝑨𝑵𝑫𝑬𝑺 𝑴𝑬𝑵𝑼");

      msg += `⛧ 𝑺𝒀𝑺𝑻𝑬𝑴 𝑰𝑵𝑭𝑶𝑹𝑴𝑨𝑻𝑰𝑶𝑵 ⛧

  ◈ Préfixe     ➺ ${prefix}
  ◈ Commandes   ➺ ${allCommands.length}
  ◈ Catégories  ➺ ${sortedCats.length}

${LINE}

          𖤐 𝑪𝑶𝑴𝑴𝑨𝑵𝑫𝑬𝑺 𖤐

`;

      for (const cat of sortedCats) {
        const cmds = categorized[cat].sort();

        msg += `╭─『 ⛧ ${categoryName(cat)} 』
┃
`;

        for (let i = 0; i < cmds.length; i += 2) {
          const first = cmds[i];
          const second = cmds[i + 1];

          msg += `┃  ◈ ${fonts.sansSerif(first)}`;
          if (second) {
            msg += `     ◈ ${fonts.sansSerif(second)}`;
          }
          msg += "\n";
        }

        msg += `╰────────────────────\n\n`;
      }

      msg += `╭─『 ♛ 𝑵𝑨𝑽𝑰𝑮𝑨𝑻𝑰𝑶𝑵 』
┃
┃  ⛧ ${prefix}help <commande>
┃  ⛧ ${prefix}help basics
┃  ⛧ ${prefix}help search <mot>
┃
╰────────────────────`;

      msg += footer();

      return message.reply(msg);
    }

    // COMMANDES ESSENTIELLES
    if (arg === "basics") {
      const basicCmdList = [
        "register", "items", "gift", "bal", "bank",
        "active", "streak", "vault", "bag", "rank",
        "ratings", "report", "trade", "uid", "pet",
        "rosashop", "garden", "arena", "mtls"
      ];

      const validCommands = [];

      for (const cmdName of basicCmdList) {
        const cmd = commands.get(cmdName);
        if (cmd && cmd.config.role <= role) {
          validCommands.push(cmd);
        }
      }

      if (!validCommands.length) {
        return message.reply(
          header("𝑨𝑪𝑪𝑬̀𝑺 𝑹𝑬𝑭𝑼𝑺𝑬́") +
          "⛧ Aucune commande essentielle disponible." +
          footer()
        );
      }

      let msg = header("𝑪𝑶𝑴𝑴𝑨𝑵𝑫𝑬𝑺 𝑬𝑺𝑺𝑬𝑵𝑻𝑰𝑬𝑳𝑳𝑬𝑺");

      for (const cmd of validCommands) {
        const cfg = cmd.config;
        msg += `╭─『 𖤐 ${fonts.sansSerif(cfg.name)} 』
┃ ◈ ${prefix}${cfg.name}
┃ ✧ ${cfg.description?.fr || "Aucune description"}
╰────────────────────\n\n`;
      }

      msg += `⛧ Pour découvrir toutes les commandes :
   ${prefix}help`;

      msg += footer();
      return message.reply(msg);
    }

    // RECHERCHE
    if (arg === "search" || arg === "find") {
      const searchStr = args.slice(1).join(" ").trim();

      if (!searchStr) {
        return message.reply(
          header("𝑹𝑬𝑪𝑯𝑬𝑹𝑪𝑯𝑬") +
          `⛧ Entre un mot-clé pour rechercher.

  ◈ Exemple :
  ${prefix}help search shop` +
          footer()
        );
      }

      const results = [];
      const searchLower = searchStr.toLowerCase();

      for (const [name, cmd] of commands) {
        if (!cmd || !cmd.config) continue;
        if ((cmd.config.role || 0) > role) continue;

        const cfg = cmd.config;
        const searchableText =
          `${name} ${cfg.name} ${cfg.category || ""} ${(cfg.aliases || []).join(" ")} ${cfg.description?.fr || ""}`.toLowerCase();

        if (searchableText.includes(searchLower)) {
          if (!results.some(c => c.config.name === cfg.name)) {
            results.push(cmd);
          }
        }
      }

      if (!results.length) {
        return message.reply(
          header("𝑨𝑼𝑪𝑼𝑵 𝑹𝑬́𝑺𝑼𝑳𝑻𝑨𝑻") +
          `⛧ Aucun résultat trouvé.

  ◈ Recherche : ${searchStr}` +
          footer()
        );
      }

      const topResults = results.slice(0, 10);

      let msg = header("𝑹𝑬́𝑺𝑼𝑳𝑻𝑨𝑻𝑺 𝑫𝑬 𝑹𝑬𝑪𝑯𝑬𝑹𝑪𝑯𝑬");

      msg += `◈ Mot recherché : ${searchStr}
◈ Résultats : ${results.length}

${LINE}

`;

      for (const cmd of topResults) {
        const cfg = cmd.config;

        msg += `╭─『 ⛧ ${fonts.sansSerif(cfg.name)} 』
┃ ◈ ${prefix}${cfg.name}
┃ ✧ ${cfg.description?.fr || "Aucune description"}
╰────────────────────\n\n`;
      }

      if (results.length > 10) {
        msg += `⛧ ${results.length - 10} autres résultats non affichés.\n`;
      }

      msg += footer();
      return message.reply(msg);
    }

    // DÉTAILS D'UNE COMMANDE
    const cmdName = args[0];
    let cmd = commands.get(cmdName);

    if (!cmd) {
      const alias = aliases.get(cmdName);
      if (alias) cmd = commands.get(alias);
    }

    if (!cmd || !cmd.config) {
      return message.reply(
        header("𝑪𝑶𝑴𝑴𝑨𝑵𝑫𝑬 𝑰𝑵𝑻𝑹𝑶𝑼𝑽𝑨𝑩𝑳𝑬") +
        `⛧ La commande "${cmdName}" n'existe pas.` +
        footer()
      );
    }

    const cfg = cmd.config;

    if ((cfg.role || 0) > role) {
      return message.reply(
        header("𝑨𝑪𝑪𝑬̀𝑺 𝑹𝑬𝑭𝑼𝑺𝑬́") +
        "⛧ Tu n'as pas la permission d'utiliser cette commande." +
        footer()
      );
    }

    let usage = cfg.guide?.fr || "Aucun guide disponible";
    usage = usage
      .replace(/{p}/g, prefix)
      .replace(/{n}/g, cfg.name)
      .replace(/{pn}/g, `${prefix}${cfg.name}`);

    const roleText =
      cfg.role == 0 ? "Tous les utilisateurs" :
      cfg.role == 1 ? "Administrateurs du groupe" :
      cfg.role == 2 ? "Administrateurs du bot" :
      "Permission spéciale";

    let msg = header("𝑫𝑬́𝑻𝑨𝑰𝑳𝑺 𝑫𝑬 𝑪𝑶𝑴𝑴𝑨𝑵𝑫𝑬");

    msg += `╭─『 𖤐 ${titleCase(cfg.name)} 』
┃
┃ ◈ Nom : ${fonts.sansSerif(cfg.name)}
┃ ◈ Auteur : ${cfg.author || "Inconnu"}
┃ ◈ Description :
┃ ${cfg.description?.fr || "Aucune description"}
┃
┃ ◈ Utilisation :
┃ ${usage}
┃
┃ ◈ Catégorie : ${cfg.category || "Autre"}
┃ ◈ Version : ${cfg.version || "1.0"}
┃ ◈ Délai : ${cfg.countDown || 1}s
┃ ◈ Permission : ${roleText}
┃ ◈ Alias : ${cfg.aliases?.length ? cfg.aliases.join(", ") : "Aucun"}
┃
╰────────────────────`;

    msg += footer();

    return message.reply(msg);
  }
};
    
