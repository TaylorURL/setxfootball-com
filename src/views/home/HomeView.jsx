import MarketingPage from "../../components/layout/MarketingPage";
import HeroSection from "./parts/HeroSection";
import PerksSection from "./parts/PerksSection";
import PlaybookSection from "./parts/PlaybookSection";
import JoinCallout from "../../components/marketing/JoinCallout";
import SEO from "../../components/seo/SEO";
import { PAGE_SEO } from "../../constants/seo/SEOConstants";

const HomeView = () => (
  <MarketingPage padded={false}>
    <SEO {...PAGE_SEO.home} />
    <HeroSection />
    <PerksSection />
    <PlaybookSection surface="navy" />
    <JoinCallout />
  </MarketingPage>
);

export default HomeView;
