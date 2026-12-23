"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useContent } from "@/components/SiteContentProvider";
import { homeService } from "@/lib/site-content/blocks/home";
import { SectionHeading } from "@/components/SectionHeading";

// 卡片可在後台增刪，所以用服務名稱判斷；其他服務先到派對頁最上方
const serviceHref = (title: string) =>
  title.includes("性別") ? "/baby-party#gender" : "/baby-party";

export const ServiceSection = () => {
  const c = useContent(homeService);
  return (
    <section
      id="service"
      aria-labelledby="service-heading"
      className="bg-white/65 py-24 md:py-32"
    >
      <div className="mx-auto max-w-content px-6">
        <SectionHeading
          watermark={c.watermark}
          title={c.title}
          description={c.description}
        />

        <motion.ul
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.18 } },
          }}
          className="mt-16 grid gap-8 md:grid-cols-3 md:gap-10"
        >
          {c.items.map((s, i) => (
            <motion.li
              key={`${i}-${s.title}`}
              variants={{
                hidden: { opacity: 0, y: 32 },
                show: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              <Link
                href={serviceHref(s.title)}
                className="group block overflow-hidden rounded-3xl bg-white shadow-[0_8px_32px_rgba(237,160,157,0.10)] ring-1 ring-brand-soft/30 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(237,160,157,0.20)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={s.image}
                    alt={s.title}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand/30 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                </div>
                <div className="p-6 md:p-7">
                  <h3 className="text-xl font-semibold text-brand md:text-2xl">
                    {s.title}
                  </h3>
                  <p className="mt-3 whitespace-pre-line leading-relaxed text-brand-ink/85">
                    {s.desc}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-brand-accent transition-all duration-300 group-hover:gap-3">
                    {c.cardLink}
                    <span
                      aria-hidden
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </span>
                </div>
              </Link>
            </motion.li>
          ))}
        </motion.ul>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 text-center"
        >
          <Link
            href="/baby-party"
            className="inline-flex items-center gap-2 rounded-full bg-brand-strong px-8 py-3 text-sm font-medium text-white shadow-lg shadow-brand/30 transition-all duration-300 hover:scale-105 hover:bg-brand-strong/90"
          >
            {c.button}
            <span aria-hidden>→</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};
