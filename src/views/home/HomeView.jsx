import MarketingPage from "../../components/layout/MarketingPage";
import HeroSection from "../../components/marketing/sections/HeroSection";
import PerksSection from "../../components/marketing/sections/PerksSection";
import PlaybookSection from "../../components/marketing/sections/PlaybookSection";
import JoinCallout from "../../components/marketing/sections/JoinCallout";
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
