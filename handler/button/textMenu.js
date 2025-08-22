module.exports = {
  ai: {
    on: "AI aktif.",
    off: "AI nonaktif."
  },
  menu: {
    main: "Ini menu utama",
    owner: "Ini info owner",
    teksnya: `
> Selamat datang! Gunakan perintah di bawah ini sesuai kebutuhan kamu.
Jika butuh bantuan, ketik help atau owner ya!`,
   teksha: `
┏━━ 𝗟𝗜𝗦𝗧 𝗠𝗘𝗡𝗨 ━⊜
 ∘ topup
 ∘ ceksaldo 
 ∘ layanan nokos
 ∘ listnegara
 ∘ operator
 ∘ nokoswa
 ∘ nokosmurah
 ∘ order
 ∘ ceksms
 ∘ ubahstatus
 ∘ cekpesanan
 𝐜𝐨𝐩𝐲𝐫𝐢𝐠𝐡𝐭 𝐝𝐞𝐧𝐳 𝐨𝐟𝐜
┗━━━━━━━━━━━━━━━━`,
teksna: `
┏━━ 𝗟𝗜𝗦𝗧 𝗠𝗘𝗡𝗨 ━⊜
 ∘ layanan 
 ∘ ceklayanan
 ∘ order 
 ∘ status 
 ∘ ceksaldo 
 𝐜𝐨𝐩𝐲𝐫𝐢𝐠𝐡𝐭 𝐝𝐞𝐧𝐳 𝐨𝐟𝐜
┗━━━━━━━━━━━━━━━━`
  },
};
const fs = require("fs")
const chalk = require("chalk")

// kode bot atau logic utama

let file = require.resolve(__filename)
fs.watchFile(file, () => {
  fs.unwatchFile(file)
  console.log(chalk.redBright(`File ${__filename} telah diupdate!`))
  delete require.cache[file]
  require(file)
})