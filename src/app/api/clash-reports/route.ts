import { z } from "zod";
import { requireSession } from "@/lib/auth/session";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";
import { ClashReportService } from "@/modules/clash-report/service";
import { ProfileRepository } from "@/modules/profiles/repository";

const createReportSchema = z.object({
  partnerUserId: z.string().min(1),
});

const patchRuleSchema = z.object({
  reportId: z.string().min(1),
  ruleId: z.string().min(1),
  title: z.string().min(2).max(100).optional(),
  rule_text: z.string().min(4).max(500).optional(),
  toggle_accept: z.boolean().optional(),
});

export async function GET() {
  try {
    const session = await requireSession();
    const service = new ClashReportService();
    return ok(service.listReportsForUser(session.userId));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    const { partnerUserId } = createReportSchema.parse(await req.json());
    const repo = new ProfileRepository();
    const userA = await repo.getBundleByUserId(session.userId);
    const userB = await repo.getBundleByUserId(partnerUserId);
    if (!userA || !userB) return fail("User profile not found", 404);

    const service = new ClashReportService();
    const report = await service.generateReport(userA, userB);
    return ok(report, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireSession();
    const body = patchRuleSchema.parse(await req.json());
    const service = new ClashReportService();
    const updated = service.updateHouseRule(
      body.reportId,
      body.ruleId,
      session.userId,
      {
        title: body.title,
        rule_text: body.rule_text,
        toggle_accept: body.toggle_accept,
      }
    );
    if (!updated) return fail("Report or rule not found", 404);
    return ok(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
