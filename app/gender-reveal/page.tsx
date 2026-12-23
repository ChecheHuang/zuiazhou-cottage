import type { Metadata } from "next";
import {
  GenderRevealGame,
  type Surprise,
} from "@/components/gender/GenderRevealGame";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { GENDER_REVEAL_PATH, parseSurpriseCode } from "@/lib/gender/reveal";
import { cleanBabyName } from "@/lib/play/items";
import { buildPageMetadata } from "@/lib/seo";
import { genderGame, genderSeo } from "@/lib/site-content/blocks/gender-reveal";
import { siteBusiness } from "@/lib/site-content/blocks/site";
import { getContent } from "@/lib/site-content/server";

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const readSurprise = async (
  searchParams: Props["searchParams"],
): Promise<Surprise | null> => {
  const params = await searchParams;
  const code = parseSurpriseCode(params.r);
  return code ? { code, babyName: cleanBabyName(params.name) } : null;
};

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const [seo, game, biz, surprise] = await Promise.all([
    getContent(genderSeo),
    getContent(genderGame),
    getContent(siteBusiness),
    readSurprise(searchParams),
  ]);
  const base = buildPageMetadata(seo, GENDER_REVEAL_PATH, biz.brand);
  if (!surprise) return base;

  // 驚喜連結的預覽只放邀請文字，不能洩漏答案；個人連結也不給搜尋引擎收錄
  const title = game.invitation.replaceAll(
    "{name}",
    surprise.babyName || game.defaultName,
  );
  // 不放 og:url：指向遊戲首頁的話，Facebook 會改抓首頁的標題
  return {
    ...base,
    title,
    robots: { index: false, follow: true },
    openGraph: { ...base.openGraph, url: undefined, title },
    twitter: { ...base.twitter, title },
  };
}

export default async function GenderRevealPage({ searchParams }: Props) {
  const [c, surprise] = await Promise.all([
    getContent(genderGame),
    readSurprise(searchParams),
  ]);
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden px-4 pb-16 pt-8 sm:px-6 md:pb-24 md:pt-12">
          <div className="relative mx-auto max-w-content text-center">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 -top-3 font-display text-[56px] italic leading-none tracking-tight text-brand-cream md:-top-6 md:text-[88px]"
            >
              {c.watermark}
            </span>
            <h1 className="relative text-3xl font-semibold tracking-wide text-brand md:text-4xl">
              {c.title}
            </h1>
            {c.description && (
              <p className="relative mx-auto mt-3 max-w-2xl text-balance leading-relaxed text-brand-ink/80">
                {c.description}
              </p>
            )}
          </div>
          <GenderRevealGame key={surprise?.code ?? "play"} surprise={surprise} />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
