const { proto, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
const axios = require("axios");

const apikeynokos = "DgXN8EhdGQHbJ3OyC1nowTiF7IWAuc";

module.exports = {
  handleMenu: async (sock, msg) => {
    return await module.exports.handleButton(sock, msg, "order_nokos");
  },

  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;

    // Step 1: Pilih Negara
    if (id === "order_nokos") {
      try {
        const res = await axios.get(`https://virtusim.com/api/v2/json.php?api_key=${apikeynokos}&action=list_country`);
        const data = res.data.data;

        const negaraSections = [
          {
            title: "Pilih Negara",
            rows: data.map(neg => ({
              title: neg.country_name,
              description: `Kode: ${neg.country_code}`,
              id: `order_negara_${neg.country_name}`
            }))
          }
        ];

        const buttons = [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: "Order NOKOS - Pilih Negara",
              sections: negaraSections
            })
          }
        ];

        const content = {
          viewOnceMessage: {
            message: {
              interactiveMessage: proto.Message.InteractiveMessage.create({
                body: { text: "Silakan pilih negara untuk order NOKOS:" },
                footer: { text: "Denz Kroco Store" },
                header: { title: "ORDER NOKOS", hasMediaAttachment: false },
                nativeFlowMessage: { buttons }
              })
            }
          }
        };

        const msgContent = generateWAMessageFromContent(sender, content, {
          userJid: sender,
          quoted: msg
        });

        return await sock.relayMessage(sender, msgContent.message, { messageId: msgContent.key.id });
      } catch (err) {
        console.error("Gagal ambil negara:", err);
        return await sock.sendMessage(sender, { text: "Gagal mengambil data negara." });
      }
    }

    // Step 2: Pilih Operator
    if (id.startsWith("order_negara_")) {
      const countryName = id.replace("order_negara_", "");

      try {
        const res = await axios.get(`https://virtusim.com/api/v2/json.php?api_key=${apikeynokos}&action=list_operator&country=${encodeURIComponent(countryName)}`);
        const operators = res.data.data;

        if (!Array.isArray(operators) || operators.length === 0) {
          return await sock.sendMessage(sender, { text: "Tidak ada operator tersedia untuk negara ini." });
        }

        const operatorSections = [
          {
            title: "Pilih Operator",
            rows: operators.map(op => ({
              title: op.toUpperCase(),
              description: `Operator: ${op}`,
              id: `order_operator_${countryName}_${op}`
            }))
          }
        ];

        const buttons = [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: "Order NOKOS - Pilih Operator",
              sections: operatorSections
            })
          }
        ];

        const content = {
          viewOnceMessage: {
            message: {
              interactiveMessage: proto.Message.InteractiveMessage.create({
                body: { text: "Silakan pilih operator untuk order:" },
                footer: { text: "Denz Kroco Store" },
                header: { title: "PILIH OPERATOR", hasMediaAttachment: false },
                nativeFlowMessage: { buttons }
              })
            }
          }
        };

        const msgContent = generateWAMessageFromContent(sender, content, {
          userJid: sender,
          quoted: msg
        });

        return await sock.relayMessage(sender, msgContent.message, { messageId: msgContent.key.id });
      } catch (err) {
        console.error("Gagal ambil operator:", err);
        return await sock.sendMessage(sender, { text: "Gagal mengambil data operator." });
      }
    }

    // Step 3: Order berdasarkan negara dan operator
    if (id.startsWith("order_operator_")) {
      const fullData = id.replace("order_operator_", "");
      const splitIndex = fullData.indexOf("_");
      const countryName = fullData.substring(0, splitIndex);
      const operator = fullData.substring(splitIndex + 1);

      try {
        const serviceRes = await axios.get(`https://virtusim.com/api/json.php?api_key=${apikeynokos}&action=services&country=${encodeURIComponent(countryName)}`);
        const services = serviceRes.data.data;

        if (!services || services.length === 0) {
          return await sock.sendMessage(sender, { text: "Tidak ada layanan tersedia untuk negara ini." });
        }

        const serviceId = services[0].id;

        const orderRes = await axios.get(`https://virtusim.com/api/json.php?api_key=${apikeynokos}&action=order&service=${serviceId}&operator=${encodeURIComponent(operator)}`);
        const orderData = orderRes.data;

        if (orderData.status) {
          return await sock.sendMessage(sender, {
            text: `✅ *Order Berhasil!*

📱 Nomor: ${orderData.data.number}
📶 Operator: ${orderData.data.operator}
🛒 Layanan: ${orderData.data.service_name}`
          }, { quoted: msg });
        } else {
          return await sock.sendMessage(sender, {
            text: `❌ Gagal Order!\n${orderData.data?.msg || 'Tidak ada pesan error.'}`
          }, { quoted: msg });
        }
      } catch (err) {
        console.error("Gagal proses order:", err);
        return await sock.sendMessage(sender, { text: "Terjadi kesalahan saat memproses order." });
      }
    }

    // Jika tidak cocok
    return await sock.sendMessage(sender, { text: "Perintah tidak dikenali." });
  }
};