// Kept apart from the components so the test can check them: bad markup fails silently.
import { SITE_URL } from "../../constants/seo/SEOConstants";

const absolute = (path) => `${SITE_URL}${path === "/" ? "" : path}`;

// trail runs from Home to the current page.
export const breadcrumbList = (trail) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.label,
    item: absolute(crumb.to),
  })),
});

export const faqPage = (entries) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: entries.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});
