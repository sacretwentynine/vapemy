import type { MyContext } from "./types.js";
import type { InputRichMessage } from "grammy/types";
export async function showRichScreen(
  ctx: MyContext,
  html: string,
  photoUrl?: string,
) {
  const richMessage: InputRichMessage = photoUrl
    ? {
        html,
        media: [{ id: "banner", media: { type: "photo", media: photoUrl } }],
      }
    : { html };
  if (ctx.callbackQuery?.message && ctx.chat) {
    try {
      await ctx.api.raw.editMessageText({
        chat_id: ctx.chat.id,
        message_id: ctx.callbackQuery.message.message_id,
        rich_message: richMessage,
      });
    } catch (error) {
      console.error(error);
    }
  } else {
    await ctx.replyWithRichMessage(richMessage);
  }
}

export async function editRichById(
  ctx: MyContext,
  chatId: number,
  messageId: number,
  html: string,
) {
  try {
    await ctx.api.raw.editMessageText({
      chat_id: chatId,
      message_id: messageId,
      rich_message: { html },
    });
  } catch (error) {
    console.error(error);
  }
}
