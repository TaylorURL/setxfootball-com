// The table (lg and up) and the cards (below lg) are kept in step by hand: a field
// added to one belongs in the other.
import { useState } from "react";
import {
  ShieldCheck,
  Users,
  CheckCircle2,
  Clock,
  DollarSign,
  Search,
  Download,
  Inbox,
} from "lucide-react";
import { Alert, Field, Input, Select } from "@bradley-t-t/sunday-design-system";
import DashboardShell from "../../components/layout/DashboardShell";
import SEO from "../../components/seo/SEO";
import { PAGE_SEO } from "../../constants/seo/SEOConstants";
import { useStaffRegistrations } from "../../hooks/registrations/useStaffRegistrations";
import { formatDate, formatCurrency } from "../../utils/formatting/FormatUtility";
import { toCsv } from "../../utils/exports/CSVUtility";
import { downloadTextFile } from "../../services/exports/TextFileDownloadService";
import StaffRegistrationsTable from "./parts/StaffRegistrationsTable";
import StaffRegistrationCards from "./parts/StaffRegistrationCards";
import { actionClass } from "../../utils/ui/ActionClassUtility";
import { LoadingRegion } from "../../components/ui/Skeleton";
import LoadErrorAlert from "../../components/ui/LoadErrorAlert";
import LoadErrorPanel from "../../components/ui/LoadErrorPanel";
import { SplitText, CountUp } from "../../components/reactbits";

const CSV_HEADERS = [
  "Kid Name",
  "Age",
  "Nickname",
  "Shirt Size",
  "Quantity",
  "Total",
  "Parent Name",
  "Parent Phone",
  "Parent Email",
  "Emergency Name",
  "Emergency Phone",
  "Emergency Relation",
  "CashApp",
  "Payment Status",
  "Registered",
];

const toCsvRow = (registration) => [
  registration.kid_name,
  registration.age,
  registration.nickname || "",
  registration.shirt_size,
  registration.shirt_quantity,
  registration.total_cost,
  registration.parent_name,
  registration.parent_phone,
  registration.parent_email,
  registration.emergency_name,
  registration.emergency_phone,
  registration.emergency_relation,
  registration.cashapp_username || "",
  registration.payment_status,
  formatDate(registration.created_at),
];

const PAYMENT_FILTER_OPTIONS = [
  { value: "all", label: "All Payments" },
  { value: "paid", label: "Paid Only" },
  { value: "pending", label: "Pending Only" },
];

const StatCard = ({ icon: Icon, label, value }) => (
  <div className="card px-5 py-5">
    <Icon className="h-4 w-4 text-ds-accent-bright" aria-hidden="true" />
    {typeof value === "number" ? (
      <CountUp
        as="p"
        to={value}
        duration={1.2}
        className="numeral mt-3 text-4xl text-ds-accent sm:text-5xl"
      />
    ) : (
      <p className="numeral mt-3 text-4xl text-ds-accent sm:text-5xl">{value}</p>
    )}
    <p className="label-caps mt-2 text-ds-text-muted">{label}</p>
  </div>
);

const StaffPanelView = () => {
  const {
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
    clearPaymentError,
  } = useStaffRegistrations();
  const [expandedRows, setExpandedRows] = useState(new Set());

  const toggleExpanded = (key) =>
    setExpandedRows((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const exportToCSV = () => {
    const csv = toCsv([CSV_HEADERS, ...filtered.map(toCsvRow)]);
    downloadTextFile(`setx-registrations-${selectedYear}.csv`, csv);
  };

  const statCards = [
    { icon: Users, label: "Total", value: stats.total },
    { icon: CheckCircle2, label: "Paid", value: stats.paid },
    { icon: Clock, label: "Pending", value: stats.pending },
    { icon: DollarSign, label: "Collected", value: formatCurrency(stats.paidRevenue) },
    { icon: DollarSign, label: "Expected", value: formatCurrency(stats.totalRevenue) },
  ].map((card) => (hasRows ? card : { ...card, value: "–" }));

  return (
    <DashboardShell active="staff">
      <SEO {...PAGE_SEO.staff} />
      <div className="mx-auto w-full max-w-[1160px] px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="eyebrow">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Staff Console
            </span>
            <h1 className="display mt-6 text-4xl text-ds-text sm:text-5xl lg:text-6xl">
              <SplitText text="Staff Panel." splitType="chars" delay={35} />
            </h1>
            <p className="body-copy mt-4 max-w-2xl text-lg text-ds-text-muted">
              Manage camp sign-ups, payments, and shirt orders by season.
            </p>
          </div>
          <Field label="Season" className="lg:w-44">
            <Select
              value={String(selectedYear)}
              onValueChange={(value) => setSelectedYear(parseInt(value, 10))}
              triggerClassName="w-full"
              options={years.map((year) => ({ value: String(year), label: `${year} Season` }))}
            />
          </Field>
        </header>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {statCards.map((card) => (
            <StatCard key={card.label} icon={card.icon} label={card.label} value={card.value} />
          ))}
        </div>

        <div className="card-flat mt-8 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Field label="Search" className="sm:flex-1">
              <Input
                type="search"
                placeholder="Name or email"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                leading={<Search />}
                autoComplete="off"
              />
            </Field>
            <div className="flex items-end gap-3">
              <Field label="Payment" className="flex-1 sm:flex-none">
                <Select
                  value={paymentFilter}
                  onValueChange={setPaymentFilter}
                  triggerClassName="w-full sm:w-44"
                  options={PAYMENT_FILTER_OPTIONS}
                />
              </Field>
              <button
                type="button"
                onClick={exportToCSV}
                disabled={loading || !hasRows}
                className={actionClass({ className: "shrink-0" })}
              >
                <Download className="h-4 w-4" aria-hidden="true" /> Export
              </button>
            </div>
          </div>
        </div>

        <div role="status" aria-live="polite">
          {paymentError && (
            <Alert tone="danger" className="mt-6" onDismiss={clearPaymentError}>
              {paymentError}
            </Alert>
          )}
          {hasRows && loadFailed ? (
            <LoadErrorAlert onRetry={retryLoad}>
              Failed to refresh the sign-ups. The list may be out of date.
            </LoadErrorAlert>
          ) : (
            hasRows &&
            yearsFailed && (
              <LoadErrorAlert onRetry={retryLoad}>Failed to load every season.</LoadErrorAlert>
            )
          )}
        </div>

        {loading ? (
          <LoadingRegion label="Loading the roster" className="mt-8">
            <StaffRegistrationsTable loading groups={[]} expandedRows={expandedRows} />
          </LoadingRegion>
        ) : !hasRows ? (
          <LoadErrorPanel title="Sign-ups didn’t load" onRetry={retryLoad}>
            Failed to load the sign-ups for {selectedYear}. Check your connection and try again.
          </LoadErrorPanel>
        ) : grouped.length === 0 ? (
          <div className="mt-8 rounded-ds-lg border-rule border-dashed border-ds-border-strong bg-ds-bg-elevated p-12 text-center">
            <Inbox className="mx-auto h-7 w-7 text-ds-text-faint" aria-hidden="true" />
            <h2 className="display mt-5 text-2xl text-ds-text">No sign-ups found</h2>
            <p className="body-copy mx-auto mt-3 max-w-md text-ds-text-muted">
              Nothing matches your filters for {selectedYear}.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-8 hidden lg:block">
              <StaffRegistrationsTable
                groups={grouped}
                expandedRows={expandedRows}
                onToggleExpand={toggleExpanded}
                updatingPayment={updatingPayment}
                onTogglePayment={togglePayment}
              />
            </div>
            <div className="mt-8 lg:hidden">
              <StaffRegistrationCards
                groups={grouped}
                expandedRows={expandedRows}
                onToggleExpand={toggleExpanded}
                updatingPayment={updatingPayment}
                onTogglePayment={togglePayment}
              />
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
};

export default StaffPanelView;
