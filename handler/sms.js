const axios = require("axios");

const apikeynokos = "DgXN8EhdGQHbJ3OyC1nowTiF7IWAuc"; // Ganti API key kamu

module.exports = {
  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;
    const url = `https://virtusim.com/api/json.php?api_key=${apikeynokos}&action=active_order`;

    if (id === "sms_nokos" || id === "refresh_sms") {
      try {
        const response = await axios.get(url);
        const data = response.data;

        let pesan = "*Daftar Orderan Aktif:*\n\n";

        if (!data.status || !data.data || data.data.length === 0) {
          pesan += "_Tidak ada orderan aktif saat ini._\n";
        } else {
          data.data.forEach(order => {
            pesan += `• ID: ${order.id || "-"}\n  Status: ${order.status}\n  Nomor: ${order.number}\n  OTP: ${order.otp || "-"}\n  SMS: ${order.sms || "-"}\n  Service: ${order.service_name}\n\n`;
          });
        }

        // Kirim pesan dengan tombol refresh
        await sock.sendMessage(sender, {
          text: pesan,
          footer: "Klik tombol di bawah untuk refresh data.",
          buttons: [
            {
              buttonId: "refresh_sms",
              buttonText: { displayText: "🔁 Refresh SMS" },
              type: 1
            }
          ],
          headerType: 1
        }, { quoted: msg });

      } catch (error) {
        console.error("Gagal ambil SMS:", error);
        return sock.sendMessage(sender, { text: "Gagal mengambil data dari server." }, { quoted: msg });
      }
    }
  }
};