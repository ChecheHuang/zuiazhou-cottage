"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { motion, useReducedMotion } from "framer-motion";
import { useContent } from "@/components/SiteContentProvider";
import { BalloonStage, GENDER_COLOR } from "@/components/gender/BalloonStage";
import { SurpriseLinkForm } from "@/components/gender/SurpriseLinkForm";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import {
  GENDER_REVEAL_PATH,
  genderOfCode,
  parsePumpsToPop,
  randomGender,
  type Gender,
} from "@/lib/gender/reveal";
import { MAX_NAME_LENGTH, cleanBabyName } from "@/lib/play/items";
import { drawResultCard } from "@/lib/play/result-card";
import { useSfx } from "@/lib/play/use-sfx";
import { genderGame } from "@/lib/site-content/blocks/gender-reveal";
import { lineChatHref, siteBusiness } from "@/lib/site-content/blocks/site";

const BURST_MS = 900;
const HEART: Record<Gender, string> = { boy: "💙", girl: "💗" };

export interface Surprise {
  code: string;
  babyName: string;
}

type Phase =
  | { kind: "balloon"; pumps: number }
  | { kind: "burst"; gender: Gender }
  | { kind: "result"; gender: Gender };

const MODES = ["random", "surprise"] as const;
type Mode = (typeof MODES)[number];

const START: Phase = { kind: "balloon", pumps: 0 };

const throwConfetti = (gender: Gender) => {
  const color = getComputedStyle(document.documentElement)
    .getPropertyValue(`--color-${gender}`)
    .trim();
  void confetti({
    particleCount: 160,
    spread: 100,
    startVelocity: 45,
    origin: { y: 0.45 },
    colors: [color, "#ffffff"],
    disableForReducedMotion: true,
  });
};

const downloadFile = (file: File) => {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
};

const isAbort = (error: unknown) =>
  error instanceof DOMException && error.name === "AbortError";

export const GenderRevealGame = ({
  surprise: initialSurprise,
}: {
  /** 親友從驚喜連結進來時才有 */
  surprise: Surprise | null;
}) => {
  const c = useContent(genderGame);
  const biz = useContent(siteBusiness);
  const reduced = useReducedMotion() ?? false;
  const sfx = useSfx();
  const [surprise, setSurprise] = useState(initialSurprise);
  const [mode, setMode] = useState<Mode>("random");
  const [nameInput, setNameInput] = useState("");
  const [phase, setPhase] = useState<Phase>(START);
  const [savingImage, setSavingImage] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  // 手機戳氣球時畫面通常已往下捲，結果出來要把卡片頂端帶回畫面
  useEffect(() => {
    const el = stageRef.current;
    if (phase.kind !== "result" || !el) return;
    if (el.getBoundingClientRect().top < 0) {
      el.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
    }
  }, [phase.kind, reduced]);

  const pumpsToPop = parsePumpsToPop(c.pumpsToPop);
  const babyName = surprise ? surprise.babyName : cleanBabyName(nameInput);
  const displayName = babyName || c.defaultName;
  const genderNames: Record<Gender, string> = {
    boy: c.boyName,
    girl: c.girlName,
  };
  const titleFor = (gender: Gender) =>
    c.resultTitle
      .replaceAll("{name}", displayName)
      .replaceAll("{gender}", genderNames[gender]);

  const pump = () => {
    if (phase.kind !== "balloon") return;
    // iOS 要在點擊當下啟用音效
    sfx.unlock();
    const pumps = phase.pumps + 1;
    if (pumps < pumpsToPop) {
      sfx.pop();
      setPhase({ kind: "balloon", pumps });
      return;
    }
    const gender = surprise ? genderOfCode(surprise.code) : randomGender();
    sfx.fanfare();
    throwConfetti(gender);
    trackEvent("finish_gender_reveal", {
      mode: surprise ? "surprise" : "random",
    });
    setPhase({ kind: "burst", gender });
    timer.current = setTimeout(
      () => setPhase({ kind: "result", gender }),
      BURST_MS,
    );
  };

  const playYourself = () => {
    // 離開親友的驚喜連結，網址列換回乾淨的遊戲網址
    window.history.replaceState(null, "", GENDER_REVEAL_PATH);
    setSurprise(null);
    setPhase(START);
  };

  // 手機能分享檔案就叫出分享面板（可存到相簿、傳 LINE、IG），不行就直接下載
  const shareOrDownload = async (file: File) => {
    if (!navigator.canShare?.({ files: [file] })) return downloadFile(file);
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      // 使用者自己關掉分享面板就不用再下載
      if (!isAbort(error)) downloadFile(file);
    }
  };

  const saveImage = async (gender: Gender) => {
    setSavingImage(true);
    try {
      const blob = await drawResultCard({
        title: titleFor(gender),
        item: { emoji: HEART[gender], name: genderNames[gender], meaning: "" },
        blessing: c.blessing,
        brand: biz.brand,
        cta: c.cardCta,
        link: `${window.location.host}${GENDER_REVEAL_PATH}`,
        instagram: biz.instagram,
      });
      await shareOrDownload(
        new File([blob], "性別揭曉.png", { type: "image/png" }),
      );
    } catch (error) {
      console.error("[gender-reveal] 存成圖片失敗", error);
    } finally {
      setSavingImage(false);
    }
  };

  const hint =
    phase.kind === "balloon" && phase.pumps > 0
      ? c.pumpHint.replaceAll("{count}", String(pumpsToPop - phase.pumps))
      : c.balloonHint;

  return (
    <div
      ref={stageRef}
      className="mx-auto mt-6 max-w-2xl scroll-mt-20 [overflow-anchor:none]"
    >
      {phase.kind === "result" ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <div
            role="status"
            className="rounded-[2rem] border-4 bg-white px-6 py-10 text-center shadow-lg"
            style={{ borderColor: GENDER_COLOR[phase.gender] }}
          >
            <div
              aria-hidden
              className="mx-auto grid size-36 place-items-center rounded-full text-7xl"
              style={{ backgroundColor: GENDER_COLOR[phase.gender] }}
            >
              👶
            </div>
            <h2 className="mt-6 text-3xl font-semibold tracking-wide text-brand-ink">
              {titleFor(phase.gender)}
              <span aria-hidden> {HEART[phase.gender]}</span>
            </h2>
            <p className="mt-4 whitespace-pre-line leading-loose text-brand-ink/80">
              {c.blessing}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              disabled={savingImage}
              onClick={() => saveImage(phase.gender)}
              className="rounded-full bg-brand-strong px-7 py-3 font-medium text-white shadow-lg shadow-brand/30 transition-transform duration-300 hover:scale-105 disabled:opacity-60"
            >
              {savingImage ? c.savingImage : c.saveImageButton}
            </button>
            <button
              type="button"
              onClick={() => setPhase(START)}
              className="rounded-full border border-brand-soft/60 bg-white px-7 py-3 font-medium text-brand-strong transition-colors hover:bg-brand-soft/30"
            >
              {c.againButton}
            </button>
            {surprise && (
              <button
                type="button"
                onClick={playYourself}
                className="rounded-full border border-brand-soft/60 bg-white px-7 py-3 font-medium text-brand-strong transition-colors hover:bg-brand-soft/30"
              >
                {c.playYourselfButton}
              </button>
            )}
          </div>

          <div className="mt-10 flex flex-col items-center gap-4 rounded-3xl bg-brand-beige/70 px-6 py-8 text-center ring-1 ring-brand-soft/40">
            <p className="whitespace-pre-line leading-loose text-brand-ink">
              {c.ctaText}
            </p>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <a
                href={lineChatHref(biz, c.ctaLineMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-[#06c755] px-7 py-3 text-sm font-medium text-white shadow-lg shadow-[#06c755]/30 transition-transform duration-300 hover:scale-105"
              >
                {c.ctaLineButton}
              </a>
              <Link
                href="/baby-party#gender"
                className="inline-flex items-center justify-center rounded-full border border-brand-soft/60 bg-white px-7 py-3 text-sm font-medium text-brand-strong transition-colors hover:bg-brand-soft/30"
              >
                {c.ctaMoreButton}
              </Link>
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="flex flex-col gap-4">
          {surprise ? (
            <p className="text-balance text-center text-xl font-medium text-brand-ink">
              {c.invitation.replaceAll("{name}", displayName)}
            </p>
          ) : (
            <>
              <div
                role="radiogroup"
                aria-label={c.title}
                className="mx-auto inline-flex rounded-full bg-white/80 p-1 shadow-sm ring-1 ring-brand-soft/60"
              >
                {MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={mode === m}
                    disabled={phase.kind === "burst"}
                    onClick={() => {
                      setMode(m);
                      setPhase(START);
                    }}
                    className={cn(
                      "rounded-full px-5 py-2 text-sm font-medium transition-colors",
                      mode === m
                        ? "bg-brand-strong text-white shadow"
                        : "text-brand-strong hover:bg-brand-soft/30",
                    )}
                  >
                    {m === "random" ? c.modeRandom : c.modeSurprise}
                  </button>
                ))}
              </div>
              <label className="flex flex-col gap-2 text-center">
                <span className="text-sm font-medium tracking-wider text-brand-strong">
                  {c.nameLabel}
                </span>
                <input
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={MAX_NAME_LENGTH}
                  placeholder={c.namePlaceholder}
                  className="mx-auto w-full max-w-xs rounded-full border border-brand-soft/70 bg-white px-5 py-3 text-center text-base text-brand-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand-soft/40"
                />
              </label>
            </>
          )}

          {!surprise && mode === "surprise" ? (
            <SurpriseLinkForm babyName={babyName} />
          ) : (
            <>
              <BalloonStage
                progress={phase.kind === "balloon" ? phase.pumps / pumpsToPop : 1}
                burst={phase.kind === "burst" ? phase.gender : null}
                hint={hint}
                reduced={reduced}
                onPump={pump}
              />
              <button
                type="button"
                onClick={sfx.toggle}
                aria-pressed={sfx.enabled}
                className="mx-auto rounded-full px-3 py-1 text-xs text-brand-ink/80 hover:bg-brand-soft/30"
              >
                {sfx.enabled ? c.soundOn : c.soundOff}
              </button>
            </>
          )}
        </div>
      )}

      {!surprise && mode === "random" && c.disclaimer && (
        <p className="mt-10 text-center text-xs text-brand-ink/80">
          {c.disclaimer}
        </p>
      )}
    </div>
  );
};
