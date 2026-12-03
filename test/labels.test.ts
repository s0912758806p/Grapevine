import { describe, expect, it } from "vitest";
import { BOARDS } from "@/lib/boards";
import { en } from "@/lib/i18n/dict/en";
import { zhTW } from "@/lib/i18n/dict/zh-TW";
import { boardText, cityLabel, jobCompany, jobPay, jobPlace, jobType } from "@/lib/i18n/labels";
import { MEETUP_CITIES } from "@/lib/forum/meta";

describe("labels", () => {
  it("every board has text in both languages", () => {
    for (const b of BOARDS) {
      expect(boardText(zhTW, b.slug).name).toBeTruthy();
      expect(boardText(en, b.slug).name).toBeTruthy();
      expect(boardText(en, b.slug).rules.length).toBe(boardText(zhTW, b.slug).rules.length);
    }
    expect(boardText(en, "qa").name).toBe("Q&A");
  });

  it("mirrored boards name their source", () => {
    expect(boardText(zhTW, "weekly").mirrorLabel).toBe("科技愛好者週刊");
    expect(boardText(en, "jobs").mirrorLabel).toBe("F2E Jobs");
  });

  it("every meetup city has an English label", () => {
    for (const city of Object.keys(MEETUP_CITIES)) expect(cityLabel(en, city)).toMatch(/^[A-Za-z ]+$/);
    expect(cityLabel(zhTW, "台北")).toBe("台北");
    expect(cityLabel(en, "火星")).toBe("火星");
  });

  it("job facts fall back to the dictionary", () => {
    const job = { company: null, place: "remote", type: "contract", pay: "see-body" } as const;
    expect(jobCompany(en, job)).toBe(en.jobs.unspecified);
    expect(jobPay(en, job)).toBe(en.jobs.seeBody);
    expect(jobPay(zhTW, { ...job, pay: null })).toBe("未註明");
    expect(jobPay(zhTW, { ...job, pay: "[待填寫]" })).toBe("[待填寫]");
    expect(jobPlace(en, "remote")).toBe("Remote");
    expect(jobType(zhTW, "full")).toBe("全職");
  });
});
