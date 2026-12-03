// Every layout's <main> needs id="main" and tabIndex={-1}, or this focus move does nothing.
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const RouteFocus = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const main = document.getElementById("main");
    if (main) main.focus({ preventScroll: true });
  }, [pathname]);

  return null;
};

export default RouteFocus;
