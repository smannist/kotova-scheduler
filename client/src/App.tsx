import { useState } from "react";
import { CustomerPlan } from "./components/CustomerPlan";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { NewCustomerCard } from "./components/NewCustomerCard";
import { OverviewTabs } from "./components/OverviewTabs";
import { PageIntro } from "./components/PageIntro";
import { PreviewSheet } from "./components/PreviewSheet";
import { ScheduleView } from "./components/ScheduleView";
import { UnassignedVisits } from "./components/UnassignedVisits";
import { DEMO_MONTHS } from "./demo";
import { useAvailabilityCalendar } from "./hooks/useAvailabilityCalendar";
import { useCleanerSchedule } from "./hooks/useCleanerSchedule";
import { useCustomerVisits } from "./hooks/useCustomerVisits";
import { useDemoReset } from "./hooks/useDemoReset";
import { useNewCustomerForm } from "./hooks/useNewCustomerForm";
import { usePlannerData } from "./hooks/usePlannerData";
import { useSeriesPlanner } from "./hooks/useSeriesPlanner";

import type { Cleaner, Customer, SeriesRequest } from "./types";
import type { OverviewTab } from "./components/OverviewTabs";

// A customer is new until their first plan gives them a regular cleaner
const isNewCustomer = (customer: Customer) =>
  customer.regularCleanerId === null;

const areasOf = (cleaners: Cleaner[]) =>
  [...new Set(cleaners.map(({ area }) => area))].sort((a, b) =>
    a.localeCompare(b, "fi"),
  );

const App = () => {
  // Bumped after every change on the server, so all views load fresh data
  const [dataVersion, setDataVersion] = useState(0);
  // Nothing is picked in the Asiakkaat and Siivoojat tabs until the planner searches
  const [planCustomerId, setPlanCustomerId] = useState<number>();
  const [planMonth, setPlanMonth] = useState(DEMO_MONTHS[0]!);
  const [overviewTab, setOverviewTab] = useState<OverviewTab>("unassigned");
  const [scheduleCleanerId, setScheduleCleanerId] = useState<number>();
  const [scheduleMonth, setScheduleMonth] = useState(DEMO_MONTHS[0]!);

  const reloadData = () => setDataVersion((version) => version + 1);

  // After saving, the customer has a plan: show it and the cleaner's new visits
  const showSavedSeries = (request: SeriesRequest) => {
    setPlanCustomerId(request.customerId);
    setPlanMonth(request.startMonth);
    setOverviewTab("customers");
    setScheduleCleanerId(request.preferredCleanerId);
    setScheduleMonth(request.startMonth);
    reloadData();
  };

  const plannerData = usePlannerData(dataVersion);
  const customers = plannerData.data?.customers ?? [];
  const cleaners = plannerData.data?.cleaners ?? [];
  const newCustomers = customers.filter(isNewCustomer);
  const plannedCustomers = customers.filter(
    (customer) => !isNewCustomer(customer),
  );

  const planner = useSeriesPlanner(showSavedSeries);
  const customerForm = useNewCustomerForm((customer) => {
    planner.selectCustomer(customer);
    reloadData();
  });
  const newCustomer = newCustomers.find(
    ({ id }) => id === planner.request.customerId,
  );
  const plannedCustomer = plannedCustomers.find(
    ({ id }) => id === planCustomerId,
  );

  const calendar = useAvailabilityCalendar({
    area: newCustomer?.area ?? "",
    durationMin: planner.request.durationMin,
    version: dataVersion,
  });
  // Tab data loads only when its tab is open
  const customerVisits = useCustomerVisits(
    planCustomerId,
    dataVersion,
    overviewTab === "customers",
  );
  const cleanerSchedule = useCleanerSchedule(
    scheduleCleanerId,
    scheduleMonth,
    dataVersion,
    overviewTab === "cleaners",
  );
  const demoReset = useDemoReset(() => {
    planner.reset();
    customerForm.close();
    setPlanCustomerId(undefined);
    setPlanMonth(DEMO_MONTHS[0]!);
    setScheduleCleanerId(undefined);
    setScheduleMonth(DEMO_MONTHS[0]!);
    setOverviewTab("unassigned");
    reloadData();
  });

  if (!plannerData.data) {
    return (
      <main className="flex min-h-svh items-center justify-center p-6 text-muted-foreground">
        {plannerData.hasFailed
          ? "Palvelimeen ei saada yhteyttä. Yritä hetken päästä uudelleen."
          : "Ladataan…"}
      </main>
    );
  }

  return (
    <div className="relative isolate flex min-h-svh flex-col">
      <div aria-hidden="true" className="fixed inset-0 -z-10 page-backdrop" />
      <Header isResetting={demoReset.isResetting} onReset={demoReset.reset} />
      <PageIntro
        plannedCustomerCount={plannedCustomers.length}
        newCustomerCount={newCustomers.length}
        cleanerCount={cleaners.length}
        unassignedCount={plannerData.data.unassignedVisits.length}
      />
      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-start gap-6 p-4 md:p-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <NewCustomerCard
          newCustomers={newCustomers}
          customer={newCustomer}
          cleaners={cleaners}
          areas={areasOf(cleaners)}
          planner={planner}
          calendar={calendar}
          customerForm={customerForm}
        />

        <OverviewTabs
          tab={overviewTab}
          unassignedCount={plannerData.data.unassignedVisits.length}
          onTabChange={setOverviewTab}
          unassigned={
            <UnassignedVisits
              visits={plannerData.data.unassignedVisits}
              customers={customers}
              cleaners={cleaners}
            />
          }
          customers={
            <CustomerPlan
              customers={plannedCustomers}
              cleaners={cleaners}
              customer={plannedCustomer}
              visits={customerVisits.visits}
              month={planMonth}
              hasFailed={customerVisits.hasFailed}
              onCustomerChange={(customer) => setPlanCustomerId(customer.id)}
              onMonthChange={setPlanMonth}
            />
          }
          cleaners={
            <ScheduleView
              cleaners={cleaners}
              customers={customers}
              cleanerId={scheduleCleanerId}
              month={scheduleMonth}
              schedule={cleanerSchedule.schedule}
              hasFailed={cleanerSchedule.hasFailed}
              onCleanerChange={setScheduleCleanerId}
              onMonthChange={setScheduleMonth}
            />
          }
        />
      </main>
      <Footer />
      <PreviewSheet
        rows={planner.previewRows}
        request={planner.request}
        customerArea={newCustomer?.area ?? ""}
        cleaners={cleaners}
        errorMessage={planner.errorMessage}
        isBusy={planner.isBusy}
        onConfirm={planner.confirm}
        onClose={planner.closePreview}
      />
    </div>
  );
};

export default App;
