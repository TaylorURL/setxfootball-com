// Surface rhythm: paper story, navy coaches, recessed differentiator, paper
// FAQ, recessed join.
import MarketingPage from "../../components/layout/MarketingPage";
import StorySection from "../../components/marketing/sections/StorySection";
import CoachesSection from "../../components/marketing/sections/CoachesSection";
import DifferentiatorSection from "../../components/marketing/sections/DifferentiatorSection";
import FAQSection from "../../components/marketing/sections/FAQSection";
import JoinCallout from "../../components/marketing/sections/JoinCallout";
import SEO from "../../components/seo/SEO";
import { PAGE_SEO } from "../../constants/seo/SEOConstants";
import Breadcrumbs from "../../components/seo/Breadcrumbs";

const AboutView = () => (
  <MarketingPage>
    <SEO {...PAGE_SEO.about} />
    <Breadcrumbs label="About" to="/about" />
    <StorySection />
    <CoachesSection surface="navy" />
    <DifferentiatorSection />
    <FAQSection />
    <JoinCallout />
  </MarketingPage>
);

export default AboutView;
