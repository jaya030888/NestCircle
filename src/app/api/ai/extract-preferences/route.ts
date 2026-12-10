import { z } from "zod";
import { requireSession } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/utils/api-response";
import { extractPreferencesFromText } from "@/modules/ai/preference-extractor";

const extractRequestSchema = z.object({
  message: z.string().min(3).max(1500),
});

export async function POST(req: Request) {
  try {
    await requireSession();
    const { message } = extractRequestSchema.parse(await req.json());
    const result = await extractPreferencesFromText(message);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
