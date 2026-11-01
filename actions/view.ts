"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { idSchema } from "@/lib/validators";
import {
  MAX_BAR_MINUTES,
  MIN_BAR_MINUTES,
  RANGE_OPTIONS,
  VIEW_COOKIE,
} from "@/lib/view-prefs";

const schema = z.object({
  range: z.coerce
    .number()
    .refine((h) => RANGE_OPTIONS.some((r) => r.hours === h)),
  bar: z.coerce.number().int().min(MIN_BAR_MINUTES).max(MAX_BAR_MINUTES),
});

export async function saveViewPrefs(formData: FormData): Promise<void> {
  const parsed = schema.safeParse({
    range: formData.get("range"),
    bar: formData.get("bar"),
  });
  if (!parsed.success) return;

  const jar = await cookies();
  jar.set(
    VIEW_COOKIE,
    JSON.stringify({
      rangeHours: parsed.data.range,
      barMinutes: parsed.data.bar,
    }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    },
  );

  revalidatePath("/sites");

  const open = formData.get("open");
  const keepOpen = typeof open === "string" && idSchema.safeParse(open).success;
  redirect(keepOpen ? `/sites?open=${open}` : "/sites");
}
