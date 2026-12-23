"use client";

import { useState } from "react";
import { useContent } from "@/components/SiteContentProvider";
import { GENDER_COLOR } from "@/components/gender/BalloonStage";
import { openTracked } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import {
  GENDERS,
  createSurpriseCode,
  surprisePath,
  type Gender,
} from "@/lib/gender/reveal";
import { genderGame } from "@/lib/site-content/blocks/gender-reveal";

const lineTextShareUrl = (text: string) =>
  `https://line.me/R/share?text=${encodeURIComponent(text)}`;

// 爸媽先選好答案，產生給親友揭曉的連結
export const SurpriseLinkForm = ({ babyName }: { babyName: string }) => {
  const c = useContent(genderGame);
  const [gender, setGender] = useState<Gender | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const labels: Record<Gender, string> = { boy: c.boyName, girl: c.girlName };

  const choose = (next: Gender) => {
    setGender(next);
    setCode(null);
  };

  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
    } catch {
      // 瀏覽器不給寫剪貼簿時，改讓使用者自己複製
      window.prompt(c.copyButton, url);
    }
  };

  // 小名直接從目前輸入的值組進網址，產生後再改小名，連結也會跟著更新。
  // 代碼只會在點擊後產生，這裡一定是在瀏覽器裡執行。
  const link = code
    ? `${window.location.origin}${surprisePath({ code, babyName })}`
    : null;
  const invitation = c.invitation.replaceAll("{name}", babyName || c.defaultName);

  return (
    <div className="flex flex-col items-center gap-5 rounded-[2rem] bg-white/70 px-5 py-8 text-center ring-1 ring-brand-soft/60">
      <p className="whitespace-pre-line text-balance leading-relaxed text-brand-ink">
        {c.surpriseIntro}
      </p>
      <div role="radiogroup" aria-label={c.genderLabel} className="w-full">
        <p className="text-sm text-brand-ink/80">{c.genderLabel}</p>
        <div className="mx-auto mt-3 grid max-w-sm grid-cols-2 gap-3">
          {GENDERS.map((g) => (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={gender === g}
              onClick={() => choose(g)}
              className={cn(
                "flex flex-col items-center gap-2 rounded-2xl bg-white px-4 py-5 font-medium text-brand-ink transition-shadow",
                gender === g
                  ? "shadow-lg ring-4 ring-brand-strong"
                  : "ring-1 ring-brand-soft/60 hover:shadow-md",
              )}
            >
              <span
                aria-hidden
                className="size-10 rounded-full"
                style={{ backgroundColor: GENDER_COLOR[g] }}
              />
              {labels[g]}
            </button>
          ))}
        </div>
      </div>

      {link ? (
        <div className="flex w-full flex-col items-center gap-3">
          <p role="status" className="text-sm text-brand-ink">
            {copiedUrl === link ? c.copiedText : c.linkReady}
          </p>
          <p className="w-full max-w-md break-all rounded-2xl bg-brand-beige px-4 py-3 text-sm text-brand-ink">
            {link}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => copy(link)}
              className="rounded-full bg-brand-strong px-7 py-3 font-medium text-white shadow-lg shadow-brand/30 transition-transform duration-300 hover:scale-105"
            >
              {c.copyButton}
            </button>
            <button
              type="button"
              onClick={() =>
                openTracked(
                  lineTextShareUrl(`${invitation}\n${link}`),
                  "gender_surprise",
                )
              }
              className="rounded-full bg-[#06c755] px-7 py-3 font-medium text-white shadow-lg shadow-[#06c755]/30 transition-transform duration-300 hover:scale-105"
            >
              {c.lineShareButton}
            </button>
          </div>
          <a
            href={link}
            target="_blank"
            rel="noopener"
            className="text-sm font-medium text-brand-strong underline-offset-4 hover:underline"
          >
            {c.previewButton}
          </a>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => gender && setCode(createSurpriseCode(gender))}
          disabled={!gender}
          className="rounded-full bg-brand-strong px-10 py-3.5 text-lg font-medium text-white shadow-lg shadow-brand/30 transition-transform duration-300 hover:scale-105 disabled:scale-100 disabled:opacity-50"
        >
          {c.createButton}
        </button>
      )}
    </div>
  );
};
