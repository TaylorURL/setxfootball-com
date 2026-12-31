import MarketingPage from "../../components/layout/MarketingPage";
import StorySection from "./parts/StorySection";
import CoachesSection from "./parts/CoachesSection";
import DifferentiatorSection from "./parts/DifferentiatorSection";
import FAQSection from "./parts/FAQSection";
import JoinCallout from "../../components/marketing/JoinCallout";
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
