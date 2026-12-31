import MarketingPage from "../../components/layout/MarketingPage";
import GallerySection from "./parts/GallerySection";
import JoinCallout from "../../components/marketing/JoinCallout";
import SEO from "../../components/seo/SEO";
import { PAGE_SEO } from "../../constants/seo/SEOConstants";
import Breadcrumbs from "../../components/seo/Breadcrumbs";

const GalleryView = () => (
  <MarketingPage>
    <SEO {...PAGE_SEO.gallery} />
    <Breadcrumbs label="Gallery" to="/gallery" />
    <GallerySection />
    <JoinCallout surface="navy" />
  </MarketingPage>
);

export default GalleryView;
