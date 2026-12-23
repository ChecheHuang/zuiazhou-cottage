import Link from "next/link";
import { MysteryBalloon } from "@/components/gender/BalloonStage";
import { GENDER_REVEAL_PATH } from "@/lib/gender/reveal";
import { partyGenderPlan } from "@/lib/site-content/blocks/baby-party";
import { lineChatHref, siteBusiness } from "@/lib/site-content/blocks/site";
import { getContent } from "@/lib/site-content/server";

export const GenderRevealPlan = async () => {
  const [c, biz] = await Promise.all([
    getContent(partyGenderPlan),
    getContent(siteBusiness),
  ]);
  return (
    <section
      id="gender"
      aria-labelledby="gender-heading"
      className="bg-white/65 py-20 md:py-28"
    >
      <div className="mx-auto grid max-w-content items-center gap-12 px-6 md:grid-cols-2 md:gap-16">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-brand-accent">
            {c.eyebrow}
          </p>
          <h2
            id="gender-heading"
            className="mt-3 text-3xl font-semibold tracking-wide text-brand md:text-4xl"
          >
            {c.title}
          </h2>
          <p className="mt-4 whitespace-pre-line leading-loose text-brand-ink/80">
            {c.intro}
          </p>
          <ul className="mt-8 space-y-3 text-brand-ink">
            {c.features.map((f, i) => (
              <li key={`${i}-${f}`} className="flex items-start gap-3">
                <span className="mt-2 inline-block size-2 shrink-0 rounded-full bg-brand-soft" />
                <span className="leading-relaxed">{f}</span>
              </li>
            ))}
          </ul>
          <h3 className="mt-8 font-medium text-brand">{c.stepsTitle}</h3>
          <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed text-brand-ink">
            {c.steps.map((s, i) => (
              <li key={`${i}-${s}`}>{s}</li>
            ))}
          </ol>
          <a
            href={lineChatHref(biz, c.lineMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center justify-center rounded-full bg-[#06c755] px-8 py-3 font-medium text-white shadow-lg shadow-[#06c755]/30 transition-transform duration-300 hover:scale-105"
          >
            {c.lineButton}
          </a>
        </div>

        <Link
          href={GENDER_REVEAL_PATH}
          className="group flex flex-col items-center gap-6 rounded-3xl bg-brand-beige px-6 py-10 text-center ring-1 ring-brand-soft/50"
        >
          <span className="block h-64 transition-transform duration-500 group-hover:scale-105">
            <MysteryBalloon />
          </span>
          <span className="text-brand-ink">{c.playText}</span>
          <span className="rounded-full bg-brand-strong px-8 py-3 font-medium text-white shadow-lg shadow-brand/30">
            {c.playButton}
          </span>
        </Link>
      </div>
    </section>
  );
};
