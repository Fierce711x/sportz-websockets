import * as z from "zod";

export const validJsonSchema = z.string().refine(
  val => {
    try {
      JSON.parse(val);
      return true;
    } catch {
      return false;
    }
  },
  { error: "Not Valid Json" },
);

export const subscriptionMessageSchema = z.object({
  type: z.enum(["subscribe", "unsubscribe"]),
  matchId: z.number().int().positive(),
});
