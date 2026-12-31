import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import RegistrationService, {
  isStaleWrite,
} from "../../services/registrations/RegistrationService";
import { getCurrentYear } from "../../utils/formatting/FormatUtility";
import { groupOrders } from "../../utils/registrations/RegistrationGroupingUtility";
import { PAYMENT_STATUSES } from "../../constants/camps/CampConstants";

const matchesSearch = (registration, term) => {
  const needle = term.toLowerCase();
  return (
    registration.kid_name.toLowerCase().includes(needle) ||
    registration.parent_name.toLowerCase().includes(needle) ||
    registration.parent_email.toLowerCase().includes(needle)
  );
};

// Uses every registration for the year, not the filtered rows, so the totals
// don't change while staff search or filter.
const buildStats = (registrations) => {
  const paid = registrations.filter((r) => r.payment_status === PAYMENT_STATUSES.PAID);
  const sumCost = (rows) => rows.reduce((sum, r) => sum + (r.total_cost || 0), 0);
  return {
    total: registrations.length,
    paid: paid.length,
    pending: registrations.filter((r) => r.payment_status === PAYMENT_STATUSES.PENDING).length,
    totalRevenue: sumCost(registrations),
    paidRevenue: sumCost(paid),
  };
};

const NO_ROWS = [];

export const useStaffRegistrations = () => {
  // The rows keep the year they belong to, so one season's never show or export as another's.
  const [loaded, setLoaded] = useState({ year: null, rows: NO_ROWS });
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState(getCurrentYear());
  const [fetching, setFetching] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [yearsFailed, setYearsFailed] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [updatingPayment, setUpdatingPayment] = useState(null);

  const latestLoadRef = useRef(0);
  const shownYearRef = useRef(selectedYear);

  const hasRows = loaded.year === selectedYear;
  const registrations = hasRows ? loaded.rows : NO_ROWS;
  const loading = fetching || (!hasRows && !loadFailed);

  // Only the newest load may write, or a slow answer for one year shows under another.
  const loadRegistrations = useCallback(async (year) => {
    latestLoadRef.current += 1;
    const thisLoad = latestLoadRef.current;
    setFetching(true);
    setLoadFailed(false);
    try {
      const { data, error } = await RegistrationService.getRegistrationsByYear(year);
      if (error) throw error;
      if (thisLoad === latestLoadRef.current) setLoaded({ year, rows: data });
    } catch (error) {
      console.error("Error loading registrations:", error);
      if (thisLoad === latestLoadRef.current) setLoadFailed(true);
    } finally {
      if (thisLoad === latestLoadRef.current) setFetching(false);
    }
  }, []);

  const loadYears = useCallback(async () => {
    try {
      const { data, error } = await RegistrationService.getAllYears();
      if (error) throw error;
      setYears(data);
      setSelectedYear((current) => (data.includes(current) ? current : data[0]));
      setYearsFailed(false);
    } catch (error) {
      console.error("Error loading years:", error);
      setYears((current) => (current.length ? current : [getCurrentYear()]));
      setYearsFailed(true);
    }
  }, []);

  useEffect(() => {
    loadYears();
  }, [loadYears]);

  const retryLoad = () => {
    if (yearsFailed) loadYears();
    loadRegistrations(selectedYear);
  };

  useEffect(() => {
    shownYearRef.current = selectedYear;
    setPaymentError("");
    if (selectedYear) loadRegistrations(selectedYear);
  }, [selectedYear, loadRegistrations]);

  const togglePayment = useCallback(
    async (id, currentStatus) => {
      const seen = registrations.find((registration) => registration.id === id);
      setUpdatingPayment(id);
      setPaymentError("");
      try {
        const nextStatus =
          currentStatus === PAYMENT_STATUSES.PAID
            ? PAYMENT_STATUSES.PENDING
            : PAYMENT_STATUSES.PAID;
        const { error } = await RegistrationService.updatePaymentStatus(seen, nextStatus);
        if (error && !isStaleWrite(error)) throw error;
        // Refetch rather than patch the row, so the groups and totals stay in step. A refused
        // write refetches too, to show what changed. The year may have been switched meanwhile.
        await loadRegistrations(shownYearRef.current);
        if (error) {
          setPaymentError(
            `The sign-up for ${seen.kid_name} changed or was removed, so its payment status was not updated. Check the order before you mark it.`,
          );
        }
      } catch (error) {
        console.error("Error updating payment:", error);
        setPaymentError(
          `Failed to update the payment status for ${seen.kid_name}. Please try again.`,
        );
      } finally {
        setUpdatingPayment(null);
      }
    },
    [loadRegistrations, registrations],
  );

  const filtered = useMemo(
    () =>
      registrations.filter(
        (registration) =>
          matchesSearch(registration, searchTerm) &&
          (paymentFilter === "all" || registration.payment_status === paymentFilter),
      ),
    [registrations, searchTerm, paymentFilter],
  );

  const grouped = useMemo(() => groupOrders(filtered), [filtered]);
  const stats = useMemo(() => buildStats(registrations), [registrations]);

  return {
    filtered,
    grouped,
    stats,
    years,
    selectedYear,
    setSelectedYear,
    loading,
    hasRows,
    loadFailed,
    yearsFailed,
    retryLoad,
    searchTerm,
    setSearchTerm,
    paymentFilter,
    setPaymentFilter,
    updatingPayment,
    togglePayment,
    paymentError,
    clearPaymentError: () => setPaymentError(""),
  };
};
