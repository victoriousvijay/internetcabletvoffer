
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";

import { QuickAnswer } from "@/components/ui/QuickAnswer";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FaqList } from "@/components/ui/FaqList";
import { Reveal } from "@/components/ui/Reveal";
import { CallButton } from "@/components/ui/CallButton";
import { SubNav } from "@/components/sections/SubNav";
import { ThemedHero } from "@/components/themed/ThemedHero";

import {
  Features,
  Plans,
  Ratings,
  TvBlock,
} from "@/components/themed/ProviderSections";

import { ProviderArticle } from "@/components/themed/ProviderArticle";
import { OfferDetails } from "@/components/ui/OfferDetails";
import { articles } from "@/data/content";
import { JsonLd } from "@/components/seo/JsonLd";

import { getProvider, providerTypeLabel } from "@/data/providers";
import {
  providerLocations,
  getProviderLocation,
} from "@/data/providerLocations";

import { typeLabels } from "@/data/internetTypes";
import {
  providerThemes,
  themeVars,
  type PageTheme,
} from "@/data/themes";

import {
  breadcrumbSchema,
  faqSchema,
  pageMeta,
  abs,
} from "@/lib/schema";

import {
  getProviderPhone,
  img,
  site,
  trademarkDisclaimer,
} from "@/lib/site";

type PageParams = {
  slug: string;
  location: string;
};

export function generateStaticParams(): PageParams[] {
  return providerLocations.map((item) => ({
    slug: item.provider,
    location: item.slug,
  }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { slug, location } = await params;

  const p = getProvider(slug);
  const locationData = getProviderLocation(slug, location);

  if (!p || p.callOnly || !locationData) return {};

  return pageMeta({
    title: locationData.title,
    description: locationData.description,
    path: `/providers/${p.slug}/${locationData.slug}/`,
    image: img(p.heroImage, 1200),
    absoluteTitle: true,
  });
}

const labels: Record<PageTheme["order"][number], string> = {
  overview: "Overview",
  plans: "Plans",
  features: "Features",
  ratings: "Ratings",
  tv: "TV",
  faqs: "FAQs",
};

export default async function ProviderLocationPage({
  params,
}: {
  params: Promise<PageParams>;
}) {
  const { slug, location } = await params;

  const p = getProvider(slug);
  const locationData = getProviderLocation(slug, location);

  if (!p || p.callOnly || !locationData) {
    notFound();
  }

  const theme = providerThemes[p.slug];

  if (!theme) {
    notFound();
  }

  const phoneNumber = getProviderPhone(p.slug);
  const dark = theme.heroDark;

  const pagePath = `/providers/${p.slug}/${locationData.slug}/`;

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Internet Providers", path: "/internet-providers" },
    {
      name: p.name,
      path: `/providers/${p.slug}`,
    },
    {
      name: locationData.name,
      path: pagePath,
    },
  ];

  const locationIntro =
    `Explore ${p.name} internet plans and options in ${locationData.name}. ` +
    `Compare available plan information, pricing and features, and check ` +
    `whether service is available at your exact address.`;

  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${p.name} Internet in ${locationData.name}`,
    serviceType: "Internet service",
    provider: {
      "@type": "Organization",
      name: p.name,
      logo: abs(p.logo),
    },
    areaServed: locationData.area,
    description: locationIntro,
    url: abs(pagePath),
    offers: p.plans.map((pl) => ({
      "@type": "Offer",
      name: pl.tier,
      ...(pl.price !== undefined
        ? {
            price: pl.price,
            priceCurrency: "USD",
          }
        : {}),
      description: `${pl.headline}: ${pl.download} download`,
    })),
  };

  const sections: Record<PageTheme["order"][number], React.ReactNode> = {
    overview: (
      <section
        id="overview"
        className="container-x scroll-mt-40 pt-10 sm:pt-14"
      >
        <QuickAnswer
          text={locationIntro}
          facts={[
            {
              label: "Starting price",
              value: `$${p.startingPrice}/mo`,
            },
            {
              label: "Max speed",
              value: p.maxSpeed,
            },
            {
              label: "Data",
              value: p.dataCap,
            },
            {
              label: "Contract",
              value: p.contract,
            },
          ]}
        />

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-slate-900">
            Check {p.name} availability in {locationData.name}
          </h2>

          <p className="mt-3 leading-relaxed text-slate-600">
            Internet availability can vary by neighborhood, street and
            individual address. The plans and pricing shown on this page
            are provider-level information and do not guarantee service
            availability at every address in {locationData.name}.
            Contact a specialist to check the options available at your
            exact location.
          </p>

          <div className="mt-5">
            <CallButton
              phoneNumber={phoneNumber}
              variant="primary"
            />
          </div>
        </div>
      </section>
    ),

    plans: (
      <Plans
        p={p}
        theme={theme}
        phoneNumber={phoneNumber}
      />
    ),

    features: <Features p={p} theme={theme} />,

    ratings: <Ratings p={p} />,

    tv: (
      <TvBlock
        p={p}
        phoneNumber={phoneNumber}
      />
    ),

    faqs: (
      <section
        id="faqs"
        className="container-x scroll-mt-40 py-16 sm:py-24"
      >
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <SectionHeading
            title={`${p.name} internet FAQs`}
            text={`Quick answers about ${p.name} pricing, data caps, contracts and availability.`}
          />

          <FaqList faqs={p.faqs} />
        </div>
      </section>
    ),
  };

  return (
    <div style={themeVars(theme)}>
      <JsonLd
        data={[
          breadcrumbSchema(crumbs),
          faqSchema(p.faqs),
          service,
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: locationData.h1,
            description: locationIntro,
            dateModified: site.lastReviewedISO,
            author: {
              "@type": "Organization",
              name: site.name,
            },
            publisher: {
              "@type": "Organization",
              name: site.name,
            },
            mainEntityOfPage: abs(pagePath),
          },
        ]}
      />

      <ThemedHero
        theme={theme}
        phoneNumber={phoneNumber}
        crumbs={crumbs}
        title={locationData.h1}
        intro={locationIntro}
        image={p.heroImage}
        imageAlt={`Home internet from ${p.name}`}
        logo={{
          src: p.logo,
          alt: `${p.name} logo`,
          tall: p.logoTall,
        }}
        chips={p.types.map((t) =>
          providerTypeLabel(p, t, typeLabels)
        )}
        stats={[
          {
            label: "Starting at",
            value: `$${p.startingPrice}/mo`,
          },
          {
            label: "Top speed",
            value: p.maxSpeed,
          },
          {
            label: "Contract",
            value: p.contract.toLowerCase().startsWith("no")
              ? "None"
              : "Price lock",
          },
          {
            label: "Our rating",
            value: `${p.rating.toFixed(1)} / 5`,
          },
        ]}
        primary={{
          href: "#plans",
          label: `View ${p.name} plans`,
        }}
        topline={
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold ${
              dark
                ? "bg-white/10 ring-1 ring-white/15"
                : "bg-white ring-1 ring-black/5"
            }`}
          >
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />

            {p.rating.toFixed(1)}

            <span
              className={`font-medium ${
                dark ? "text-white/60" : "text-slate-500"
              }`}
            >
              editor rating
            </span>
          </span>
        }
      />

      {p.heroNote && (
        <p className="container-x pt-5 text-center text-sm font-semibold text-acc-ink">
          {p.heroNote}
        </p>
      )}

      <div>
        <SubNav
          items={theme.order.flatMap((id) =>
            id === "plans"
              ? [
                  { id, label: labels[id] },
                  { id: "guide", label: "Guide" },
                ]
              : [{ id, label: labels[id] }]
          )}
        />

        {theme.order.map((id) => (
          <div key={id}>
            {sections[id]}

            {id === "plans" && (
              <ProviderArticle
                name={p.name}
                article={articles[p.slug]}
                photos={[p.sideImage, p.heroImage]}
                phoneNumber={phoneNumber}
              />
            )}
          </div>
        ))}

        <section
          id="availability"
          className="container-x scroll-mt-32 py-16 sm:py-24"
        >
          <Reveal className="relative overflow-hidden rounded-[2rem] px-6 py-12 sm:px-12">
            <div
              className="absolute inset-0"
              style={{
                background: theme.heroDark
                  ? theme.heroBg
                  : "var(--acc-ink)",
              }}
            />

            <div className="relative grid grid-cols-1 items-center gap-8 text-white lg:grid-cols-[1.4fr_1fr]">
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Ready to get {p.name} in {locationData.name}?
                </h2>

                <p className="mt-3 text-white/75">
                  Call now to check {p.name} plans and availability
                  at your address in {locationData.name}.
                </p>
              </div>

              <div className="flex flex-col items-start gap-2 lg:items-end">
                <CallButton
                  variant={
                    theme.invertCta || theme.acc === theme.ink
                      ? "light"
                      : "primary"
                  }
                  className="w-full !py-4 !text-base sm:w-auto"
                  phoneNumber={phoneNumber}
                />

                <p className="text-xs text-white/60">
                  Talk to a specialist. No obligation.
                </p>
              </div>
            </div>
          </Reveal>

          <p className="mt-6 text-xs leading-relaxed text-slate-500">
            {trademarkDisclaimer}
          </p>

          <OfferDetails
            slug={p.slug}
            name={p.name}
            className="mt-3"
          />
        </section>
      </div>
    </div>
  );
}
