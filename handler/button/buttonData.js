const { proto } = require("@whiskeysockets/baileys");

// Tombol dengan 1 pilihan (single select)
function createSingleSelectButton(title, sections) {
  return proto.Message.InteractiveMessage.NativeFlowMessage.create({
    buttons: [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title,
          sections
        })
      },
      {
      name: "cta_url",
      buttonParamsJson: JSON.stringify({
        display_text: "𝚁𝙴𝚅𝙸𝙴𝚆 𝚂𝙲𝚁𝙸𝙿𝚃",
        url: "https://youtube.com/shorts/ZAzP32XLiDY?si=BwYFUkkymmQmfWFC",
        merchant_url: "https://youtube.com/@denzstorex"
      })
    },
    ],
    
  });
}

// Tombol menuju link (URL)
function createLinkButton(displayText, url) {
  return proto.Message.InteractiveMessage.NativeFlowMessage.create({
    buttons: [
      {
        name: "cta_url",
        buttonParamsJson: JSON.stringify({
          display_text: displayText,
          url
        })
      }
    ]
  });
}

// Tombol dengan callback id (untuk trigger handleButton)
function createQuickReplyButton(displayText, id) {
  return proto.Message.InteractiveMessage.NativeFlowMessage.create({
    buttons: [
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: displayText,
          id
        })
      }
    ]
  });
}

// Kombinasi tombol Quick Reply
function createMultipleQuickReplies(buttonsArray) {
  return proto.Message.InteractiveMessage.NativeFlowMessage.create({
    buttons: buttonsArray.map(({ text, id }) => ({
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: text,
        id
      })
    }))
  });
}

module.exports = {
  createSingleSelectButton,
  createLinkButton,
  createQuickReplyButton,
  createMultipleQuickReplies
};