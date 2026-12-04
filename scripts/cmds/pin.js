
const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");
const { getStreamFromURL } = global.utils;

const API = "https://egret-driving-cattle.ngrok-free.app/api/pin";
const CACHE = path.join(__dirname, "cache");

async function searchPinterest(query) {
  const response = await axios.get(API, {
    params: { query, num: 90 },
    timeout: 30000
  });

  const data = response.data;
  const results = Array.isArray(data)
    ? data
    : data?.results || data?.data || data?.images || [];

  return results
    .map(item => typeof item === "string"
      ? item
      : item?.url || item?.image || item?.imageUrl
    )
    .filter(url =>
      typeof url === "string" &&
      /^https?:\/\//i.test(url)
    );
}

async function sendPinterestImages(message, urls, query) {
  let sent = 0;
  let failed = 0;

  for (const url of urls) {
    try {
      const stream = await getStreamFromURL(url);

      if (!stream) {
        failed++;
        continue;
      }

      await message.reply({
        body: `📌 Pinterest : ${query}`,
        attachment: stream
      });

      sent++;
    } catch (error) {
      failed++;
      console.error("Pinterest image error:", error.message);
    }
  }

  return { sent, failed };
}

async function generateCanvas(urls, query, page, totalPages) {
  await fs.ensureDir(CACHE);

  const width = 800;
  const height = 1600;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#151515";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 25px Arial";
  ctx.fillText("PINTEREST SEARCH", 20, 40);

  ctx.font = "16px Arial";
  ctx.fillStyle = "#cccccc";
  ctx.fillText(`Recherche : ${query}`.slice(0, 75), 20, 75);

  const padding = 15;
  const columnWidth = (width - padding * 4) / 3;
  const heights = [105, 105, 105];
  const displayedMap = [];

  for (let i = 0; i < urls.length; i++) {
    try {
      const response = await axios.get(urls[i], {
        responseType: "arraybuffer",
        timeout: 15000,
        headers: { "User-Agent": "Mozilla/5.0" }
      });

      const img = await loadImage(Buffer.from(response.data));
      const col = heights.indexOf(Math.min(...heights));

      const x = padding + col * (columnWidth + padding);
      const y = heights[col];
      const scale = Math.min(columnWidth / img.width, 450 / img.height);
      const h = img.height * scale;

      ctx.drawImage(img, x, y, columnWidth, h);

      const number = displayedMap.length + 1;
      displayedMap.push(i);

      ctx.fillStyle = "rgba(0,0,0,0.7)";
      ctx.fillRect(x, y, 45, 25);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 15px Arial";
      ctx.fillText(`#${number}`, x + 7, y + 18);

      heights[col] += h + padding;
    } catch (error) {
      console.log("Canvas image error:", error.message);
    }
  }

  if (!displayedMap.length) {
    throw new Error("Aucune image valide pour le Canvas.");
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 18px Arial";
  ctx.textAlign = "center";
  ctx.fillText(`Page ${page}/${totalPages}`, width / 2, 1560);

  const outputPath = path.join(CACHE, `pin_${Date.now()}.png`);
  await fs.writeFile(outputPath, canvas.toBuffer("image/png"));

  return { outputPath, displayedMap };
}

module.exports = {
  config: {
    name: "pinterest",
    aliases: ["pin", "Pinterest"],
    version: "3.1.0",
    author: "Lucifer Morningstar",
    countDown: 10,
    role: 0,
    shortDescription: "Recherche des images Pinterest",
    longDescription: "Recherche et envoie directement des images Pinterest dans Messenger.",
    category: "Image",
    guide: {
      fr:
        "{pn} Naruto\n" +
        "{pn} Naruto -5\n" +
        "{pn} anime wallpaper"
    }
  },

  onStart: async function ({ args, message, event }) {
    let loading;

    try {
      let count = null;
      const countArg = args.find(arg => /^-\d+$/.test(arg));

      if (countArg) {
        count = Math.min(10, Math.max(1, parseInt(countArg.slice(1), 10)));
        args = args.filter(arg => arg !== countArg);
      }

      const query = args.join(" ").trim();

      if (!query) {
        return message.reply(
          "╭───〔 PINTEREST 〕───╮\n" +
          "│ 🔍 Recherche d'images\n" +
          "│\n" +
          "│ • pinterest Naruto\n" +
          "│ • pinterest Naruto -5\n" +
          "│ • pinterest anime\n" +
          "╰──────────────────╯\n\n" +
          "ᏝᏬᏨᎥᎰᎬᏒ ᎷᎾᏒᏁᎨᎶᏕᎿᎯᏒ"
        );
      }

      loading = await message.reply("🔍 Recherche sur Pinterest...");

      const allImageUrls = await searchPinterest(query);

      if (!allImageUrls.length) {
        await message.unsend(loading.messageID).catch(() => {});
        return message.reply("❌ Aucune image trouvée.");
      }

      if (count) {
        await message.unsend(loading.messageID).catch(() => {});

        const result = await sendPinterestImages(
          message,
          allImageUrls.slice(0, count),
          query
        );

        return message.reply(
          `╭───〔 PINTEREST 〕───╮\n` +
          `│ ✅ Envoyées : ${result.sent}\n` +
          `│ ❌ Échecs : ${result.failed}\n` +
          `╰──────────────────╯\n\n` +
          `ᏝᏬᏨᎥᎰᎬᏒ ᎷᎾᏒᏁᎨᎶᏕᎿᎯᏒ`
        );
      }

      const imagesPerPage = 21;
      const totalPages = Math.ceil(allImageUrls.length / imagesPerPage);

      const { outputPath, displayedMap } = await generateCanvas(
        allImageUrls.slice(0, imagesPerPage),
        query,
        1,
        totalPages
      );

      await message.unsend(loading.messageID).catch(() => {});

      try {
        const sentMessage = await message.reply({
          body:
            `╭───〔 PINTEREST 〕───╮\n` +
            `│ 🔎 ${query}\n` +
            `│ 🖼️ ${allImageUrls.length} résultats\n` +
            `│ 📄 Page 1/${totalPages}\n` +
            `│\n` +
            `│ Réponds avec un numéro\n` +
            `│ pour recevoir une photo.\n` +
            `│ Écris next pour continuer.\n` +
            `╰──────────────────╯\n\n` +
            `ᏝᏬᏨᎥᎰᎬᏒ ᎷᎾᏒᏁᎨᎶᏕᎿᎯᏒ`,
          attachment: fs.createReadStream(outputPath)
        });

        global.GoatBot.onReply.set(sentMessage.messageID, {
          commandName: "pinterest",
          author: event.senderID,
          allImageUrls,
          query,
          imagesPerPage,
          currentPage: 1,
          totalPages,
          displayedMap
        });
      } finally {
        await fs.remove(outputPath).catch(() => {});
      }

    } catch (error) {
      console.error("PINTEREST ERROR:", error.response?.data || error.stack || error.message);

      if (loading) {
        await message.unsend(loading.messageID).catch(() => {});
      }

      return message.reply(
        "❌ Une erreur est survenue pendant la recherche Pinterest.\n" +
        "Vérifie que l'API est disponible et réessaie."
      );
    }
  },

  onReply: async function ({ event, message, Reply }) {
    try {
      if (!Reply) {
        return message.reply("❌ Session expirée. Relance Pinterest.");
      }

      if (String(event.senderID) !== String(Reply.author)) return;

      const input = (event.body || "").trim().toLowerCase();

      if (input === "next") {
        if (Reply.currentPage >= Reply.totalPages) {
          return message.reply("📌 Tu es sur la dernière page.");
        }

        const nextPage = Reply.currentPage + 1;
        const start = (nextPage - 1) * Reply.imagesPerPage;

        const { outputPath, displayedMap } = await generateCanvas(
          Reply.allImageUrls.slice(start, start + Reply.imagesPerPage),
          Reply.query,
          nextPage,
          Reply.totalPages
        );

        try {
          const sentMessage = await message.reply({
            body:
              `📌 PINTEREST — PAGE ${nextPage}/${Reply.totalPages}\n\n` +
              `Réponds avec un numéro pour recevoir une image ou écris next.`,
            attachment: fs.createReadStream(outputPath)
          });

          global.GoatBot.onReply.set(sentMessage.messageID, {
            ...Reply,
            currentPage: nextPage,
            displayedMap
          });
        } finally {
          await fs.remove(outputPath).catch(() => {});
        }

        return;
      }

      const number = Number(input);

      if (!Number.isInteger(number) || number < 1 ||
          number > Reply.displayedMap.length) {
        return message.reply('❌ Numéro invalide. Réponds avec un numéro affiché ou écris "next".');
      }

      const pageStart = (Reply.currentPage - 1) * Reply.imagesPerPage;
      const originalIndex = pageStart + Reply.displayedMap[number - 1];
      const url = Reply.allImageUrls[originalIndex];

      const stream = await getStreamFromURL(url);

      if (!stream) {
        return message.reply("❌ Impossible de récupérer cette image.");
      }

      return message.reply({
        body: `🖼️ Image #${number} — ${Reply.query}`,
        attachment: stream
      });

    } catch (error) {
      console.error("PINTEREST REPLY ERROR:", error.stack || error.message);
      return message.reply("❌ Erreur pendant l'envoi de l'image.");
    }
  }
};
                                    
