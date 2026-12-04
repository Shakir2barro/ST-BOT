
const axios = require("axios");
const { createCanvas, loadImage } = require("canvas");
const fs = require("fs-extra");
const path = require("path");
const { Readable } = require("stream");

const API = "https://egret-driving-cattle.ngrok-free.app/api/pin";
const CACHE = path.join(__dirname, "cache");

async function getImages(query) {
  const response = await axios.get(API, {
    params: { query, num: 90 },
    timeout: 30000
  });

  const data = response.data;
  const results = Array.isArray(data)
    ? data
    : data?.results || data?.data || data?.images || [];

  return results
    .map(item => typeof item === "string" ? item : item?.url || item?.image)
    .filter(url => typeof url === "string" && /^https?:\/\//i.test(url));
}

async function downloadImage(url) {
  try {
    const response = await axios.get(url, {
      responseType: "arraybuffer",
      timeout: 20000,
      maxContentLength: 15 * 1024 * 1024,
      headers: { "User-Agent": "Mozilla/5.0" }
    });

    const buffer = Buffer.from(response.data);
    if (!buffer.length) return null;

    const image = await loadImage(buffer);
    return { buffer, image };
  } catch (error) {
    console.error("Image error:", error.message);
    return null;
  }
}

async function generateCanvas(urls, query, page, totalPages) {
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
    const result = await downloadImage(urls[i]);
    if (!result) continue;

    const img = result.image;
    const col = heights.indexOf(Math.min(...heights));

    const x = padding + col * (columnWidth + padding);
    const y = heights[col];

    const scale = Math.min(
      columnWidth / img.width,
      480 / img.height
    );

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
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 18px Arial";
  ctx.textAlign = "center";
  ctx.fillText(`Page ${page}/${totalPages}`, width / 2, 1560);

  await fs.ensureDir(CACHE);

  const outputPath = path.join(
    CACHE,
    `pinterest_${Date.now()}.png`
  );

  await fs.writeFile(outputPath, canvas.toBuffer("image/png"));

  return { outputPath, displayedMap };
}

async function sendImages(message, urls, query) {
  let sent = 0;

  for (const url of urls) {
    const result = await downloadImage(url);
    if (!result) continue;

    try {
      await message.reply({
        body: `📌 Pinterest : ${query}`,
        attachment: Readable.from(result.buffer)
      });
      sent++;
    } catch (error) {
      console.error("Send error:", error.message);
    }
  }

  return sent;
}

module.exports = {
  config: {
    name: "pinterest",
    aliases: ["pin", "Pinterest"],
    version: "3.0.0",
    author: "Lucifer Morningstar",
    countDown: 10,
    role: 0,
    shortDescription: "Recherche des images Pinterest",
    longDescription: "Recherche et envoie des images Pinterest directement dans Messenger.",
    category: "Image",
    guide: {
      fr: "{pn} Naruto\n{pn} Naruto -5\n{pn} anime wallpaper"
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
          "│ • pinterest anime wallpaper\n" +
          "╰──────────────────╯\n\n" +
          "ᏝᏬᏨᎥᎰᎬᏒ ᎷᎾᏒᏁᎨᎶᏕᎿᎯᏒ"
        );
      }

      loading = await message.reply("🔍 Recherche des images Pinterest...");

      const allImageUrls = await getImages(query);

      if (!allImageUrls.length) {
        await message.unsend(loading.messageID).catch(() => {});
        return message.reply("❌ Aucune image trouvée pour cette recherche.");
      }

      if (count) {
        await message.unsend(loading.messageID).catch(() => {});

        const sent = await sendImages(
          message,
          allImageUrls.slice(0, count),
          query
        );

        return message.reply(
          sent
            ? `✅ ${sent} image(s) envoyée(s) avec succès !`
            : "❌ Impossible de récupérer les images."
        );
      }

      const imagesPerPage = 21;
      const totalPages = Math.ceil(allImageUrls.length / imagesPerPage);
      const urls = allImageUrls.slice(0, imagesPerPage);

      const { outputPath, displayedMap } = await generateCanvas(
        urls, query, 1, totalPages
      );

      await message.unsend(loading.messageID).catch(() => {});

      try {
        const sentMessage = await message.reply({
          body:
            `╭───〔 PINTEREST 〕───╮\n` +
            `│ 🔎 Recherche : ${query}\n` +
            `│ 🖼️ Résultats : ${allImageUrls.length}\n` +
            `│ 📄 Page : 1/${totalPages}\n` +
            `│\n` +
            `│ Réponds avec un numéro\n` +
            `│ pour recevoir une photo.\n` +
            `│ Écris "next" pour continuer.\n` +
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
      console.error("Pinterest error:", error.response?.data || error.message);

      if (loading) {
        await message.unsend(loading.messageID).catch(() => {});
      }

      return message.reply(
        "❌ Pinterest est momentanément indisponible.\nRéessaie plus tard."
      );
    }
  },

  onReply: async function ({ event, message, Reply }) {
    try {
      if (!Reply) {
        return message.reply("❌ Session expirée. Relance la commande.");
      }

      if (String(event.senderID) !== String(Reply.author)) return;

      const input = (event.body || "").trim().toLowerCase();

      if (input === "next") {
        if (Reply.currentPage >= Reply.totalPages) {
          return message.reply("📌 Tu es déjà sur la dernière page.");
        }

        const nextPage = Reply.currentPage + 1;
        const start = (nextPage - 1) * Reply.imagesPerPage;
        const urls = Reply.allImageUrls.slice(
          start,
          start + Reply.imagesPerPage
        );

        const loading = await message.reply("⏳ Chargement de la page...");

        try {
          const { outputPath, displayedMap } = await generateCanvas(
            urls,
            Reply.query,
            nextPage,
            Reply.totalPages
          );

          try {
            const sentMessage = await message.reply({
              body:
                `📌 PINTEREST — PAGE ${nextPage}/${Reply.totalPages}\n\n` +
                `Réponds avec un numéro pour recevoir la photo.\n` +
                `Écris "next" pour continuer.\n\n` +
                `ᏝᏬᏨᎥᎰᎬᏒ ᎷᎾᏒᏁᎨᎶᏕᎿᎯᏒ`,
              attachment: fs.createReadStream(outputPath)
            });

            global.GoatBot.onReply.set(sentMessage.messageID, {
              commandName: "pinterest",
              author: Reply.author,
              allImageUrls: Reply.allImageUrls,
              query: Reply.query,
              imagesPerPage: Reply.imagesPerPage,
              currentPage: nextPage,
              totalPages: Reply.totalPages,
              displayedMap
            });
          } finally {
            await fs.remove(outputPath).catch(() => {});
          }
        } finally {
          await message.unsend(loading.messageID).catch(() => {});
        }

        return;
      }

      const number = Number(input);

      if (!Number.isInteger(number) || number < 1) {
        return message.reply(
          '❌ Réponds avec un numéro valide ou écris "next".'
        );
      }

      const { displayedMap } = Reply;

      if (!Array.isArray(displayedMap) || number > displayedMap.length) {
        return message.reply("❌ Numéro invalide pour cette page.");
      }

      const pageStart = (Reply.currentPage - 1) * Reply.imagesPerPage;
      const originalIndex = pageStart + displayedMap[number - 1];
      const imageUrl = Reply.allImageUrls[originalIndex];

      const result = await downloadImage(imageUrl);

      if (!result) {
        return message.reply("❌ Impossible de récupérer cette image.");
      }

      await message.reply({
        body: `🖼️ Image #${number} — ${Reply.query}`,
        attachment: Readable.from(result.buffer)
      });

    } catch (error) {
      console.error("Pinterest reply error:", error.message);
      return message.reply("❌ Une erreur est survenue. Réessaie.");
    }
  }
};
