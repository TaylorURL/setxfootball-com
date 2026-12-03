// The visible trail and the BreadcrumbList markup come from one array so they never disagree.
// The last crumb is text with aria-current, not a link to the page itself.
import { Link } from "react-router-dom";
import { breadcrumbList } from "../../utils/seo/StructuredDataUtility";
import JSONLD from "./JSONLD";

const HOME_CRUMB = { label: "Home", to: "/" };

const Breadcrumbs = ({ label, to }) => {
  const markup = breadcrumbList([HOME_CRUMB, { label, to }]);

  return (
    <>
      <JSONLD data={markup} />
      <nav aria-label="Breadcrumb" className="bg-ds-bg-recessed">
        <div className="mx-auto w-full max-w-[1160px] px-5 py-3 sm:px-8 lg:px-10">
          <ol className="label-caps flex flex-wrap items-center gap-3 text-ds-text-muted">
            <li>
              <Link className="control hover:text-ds-accent-bright" to={HOME_CRUMB.to}>
                {HOME_CRUMB.label}
              </Link>
            </li>
            <li aria-hidden="true" className="text-ds-text-faint">
              /
            </li>
            <li aria-current="page" className="text-ds-text">
              {label}
            </li>
          </ol>
        </div>
      </nav>
    </>
  );
};

export default Breadcrumbs;
