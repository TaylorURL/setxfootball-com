// Per-page markup only. Site-wide markup (Organization, WebSite, SportsActivityLocation, Product)
// stays static in index.html so crawlers that run no JavaScript still see it.
import { Helmet } from "react-helmet-async";

const JSONLD = ({ data }) => (
  <Helmet>
    <script type="application/ld+json">{JSON.stringify(data)}</script>
  </Helmet>
);

export default JSONLD;
