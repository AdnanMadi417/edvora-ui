import { isStaffAction } from "features/applications/stages";
import { tableSectionPadding } from "components/ub/recipes";
import Card from "components/ub/data/cards/Card";
import React, { useState, useEffect } from "react";
import { useApplicationListState } from "features/applications/hooks/useApplicationListState";
import PipelineCard from "features/applications/partner/components/PipelineCard";

import { useAdminApplications } from "features/applications/admin/hooks/useAdminApplications";
import { useUniversities } from "features/universities/hooks";
import { useAllStages, useAllStageStatuses } from "features/applications/hooks";

import ApplicationFilterBar from "components/ub/navigation/controls/ApplicationFilterBar";
import { useFeeStrings } from "features/universities/application-fee/strings";
import { feeFilterOptionsOf } from "features/applications/application-fee/feeStatusTag";
import ApplicationsTable from "features/applications/components/ApplicationsTable";
import DashboardHeader from "components/ub/dashboard/shared/DashboardHeader";
import TablePagination from "components/ub/data/tables/TablePagination";
import api from "lib/useApi";
import { useMediaQuery } from "hooks/useMediaQuery";
import { stageLabel, statusFilterOptions } from "config/statusLabels";

const ModernApplicationsTable = () => {
  // Phones show applications as tall cards, so a page holds 10 there and 20 on wider screens.
  const isPhone = useMediaQuery("(max-width: 767px)");
  const itemsPerPage = isPhone ? 10 : 20;

  const { universities } = useUniversities();
  const {
    stages,
    stagesLoading,
    stagesError,
    refetch: refetchStages,
  } = useAllStages();
  const { stageStatuses, stageStatusesLoading } = useAllStageStatuses();
  const { returnTo, currentPage, setCurrentPage, searchTerm, setSearchTerm, debouncedSearch,
    selectedUniversity, setSelectedUniversity, selectedStages, setSelectedStages,
    selectedStageStatus, setSelectedStageStatus, selectedLifecycle, setSelectedLifecycle,
    sort, setSort, selectedNextActor, setSelectedNextActor, selectedApplicationFee, setSelectedApplicationFee, clearFilters: handleClearFilters } = useApplicationListState(stages);
  const feeFilterOptions = feeFilterOptionsOf(useFeeStrings());

  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [stageCounts, setStageCounts] = useState<Record<string, number>>({});
  const [stageActionRequired, setStageActionRequired] = useState<
    Record<string, boolean>
  >({});
  const [pipelineLoading, setPipelineLoading] = useState(true);
  const [pipelineError, setPipelineError] = useState<string | null>(null);
  const [pipelineRetry, setPipelineRetry] = useState(0);

  useEffect(() => {
    if (stages.length === 0) {
      setPipelineLoading(false);
      return;
    }
    let cancelled = false;
    setPipelineLoading(true);
    setPipelineError(null);
    Promise.all(
      stages.map((s) =>
        api
          .get("/admin/applications", {
            params: { stage_id: s.id, limit: 10, status: selectedLifecycle },
          })
          .then((res) => ({
            id: s.id,
            count: (res.data as any)?.total ?? 0,
            failed: false,
            hasAction: ((res.data as any)?.items ?? []).some((app: any) =>
              isStaffAction(app.status)
            ),
          }))
          .catch(() => ({ id: s.id, count: 0, hasAction: false, failed: true }))
      )
    ).then((results) => {
      if (cancelled) return;
      const counts: Record<string, number> = {};
      const actionMap: Record<string, boolean> = {};
      results.forEach((r) => {
        counts[r.id] = r.count;
        actionMap[r.id] = r.hasAction;
      });
      setStageCounts(counts);
      setStageActionRequired(actionMap);
      setPipelineError(
        results.some((result) => result.failed)
          ? "Some application stage totals could not load."
          : null
      );
      setPipelineLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [stages.length, selectedLifecycle, stages, pipelineRetry]);

  const {
    total: grandTotal,
    loading: totalsLoading,
    error: totalsError,
    refetch: refetchTotals,
  } = useAdminApplications({ limit: 1, status: selectedLifecycle });

  const {
    items: adminApplications,
    loading,
    total,
    error,
    refetch,
  } = useAdminApplications({
    sort,
    next_actor: selectedNextActor,
    application_fee_status: selectedApplicationFee,
    limit: itemsPerPage,
    offset: (currentPage - 1) * itemsPerPage,
    status: selectedLifecycle,
    stage_id: selectedStages ?? undefined,
    stage_status_id:
      selectedStageStatus !== "all" ? selectedStageStatus : undefined,
    search: debouncedSearch || undefined,
    university_name: selectedUniversity !== "all" ? universities.find((u) => u.id === selectedUniversity)?.name ?? selectedUniversity : undefined,
  });

  const activeFiltersCount = [
    selectedUniversity !== "all",
    selectedStages !== null,
    selectedStageStatus !== "all",
    selectedLifecycle !== "active",
    searchTerm !== "",
    selectedNextActor !== "all",
    selectedApplicationFee !== "all",
  ].filter(Boolean).length;

  // Resizing changes the page size. Keep a restored page when it is valid,
  // and clamp only after a non-empty API total has actually loaded.
  useEffect(() => {
    if (!loading && !error && total > 0) {
      const lastPage = Math.max(1, Math.ceil(total / itemsPerPage));
      if (currentPage > lastPage) setCurrentPage(lastPage);
    }
  }, [currentPage, error, itemsPerPage, loading, setCurrentPage, total]);

  const paginatedApplications = adminApplications;

  const needsAction = (status: string) =>
    isStaffAction(status);

  // Display name for a status code, from the stage-status list.
  const statusLabel = (status: string) => {
    const normalized = status?.toLowerCase().replace(/\s+/g, "_") ?? "";
    const match = stageStatuses.find(
      (s) => s.name.toLowerCase().replace(/\s+/g, "_") === normalized
    );
    return (
      match?.name ??
      (normalized.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) ||
        "Unknown")
    );
  };

  return (
    <Card extra="mt-6 ">
      {/* Header */}
      <DashboardHeader
        hideTitle
        as="h2"
        title="Applications dashboard"
        subtitle="Manage and track student applications"
        className="border-b border-ub-border p-4 sm:p-6"
      />

      {
        <div className="min-w-0 p-4 sm:p-6 border-b border-ub-border">
          <PipelineCard
            stages={stages}
            stageCounts={stageCounts}
            stageActionRequired={stageActionRequired}
            selectedId={selectedStages}
            onSelect={(id) => {
              setSelectedStages(id);
              setCurrentPage(1);
            }}
            loading={pipelineLoading || stagesLoading || totalsLoading}
            error={pipelineError || stagesError || totalsError}
            onRetry={() => {
              setPipelineRetry((value) => value + 1);
              void refetchTotals();
              if (stagesError) void refetchStages();
            }}
            scopeLabel={
              selectedLifecycle === "active"
                ? "Active applications"
                : selectedLifecycle === "hold"
                ? "Applications on hold"
                : selectedLifecycle === "cancel"
                ? "Cancelled applications"
                : "All applications"
            }
            totalCount={grandTotal}
            title="Applications pipeline"
            onViewCommission={() => {
              const commStage = stages.find((s) =>
                s.name.toLowerCase().includes("commission")
              );
              if (commStage) {
                setSelectedStages(commStage.id);
                setCurrentPage(1);
              }
            }}
          />
        </div>
      }

      <div className="border-b border-ub-border p-4 sm:p-6">
        <ApplicationFilterBar
          selectedNextActor={selectedNextActor}
          selectedApplicationFee={selectedApplicationFee}
          onApplicationFeeChange={setSelectedApplicationFee}
          applicationFeeOptions={feeFilterOptions}
          onNextActorChange={(value) => setSelectedNextActor(value as "all" | "advisor" | "staff")}
          searchTerm={searchTerm}
          onSearchChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          selectedStages={selectedStages ?? "all"}
          onStagesChange={(val) => {
            setSelectedStages(val === "all" ? null : val);
            setCurrentPage(1);
          }}
          stageOptions={stages.map((s) => ({ label: stageLabel(s.name), value: s.id }))}
          selectedUniversity={selectedUniversity}
          onUniversityChange={(val) => {
            setSelectedUniversity(val);
            setCurrentPage(1);
          }}
          universityOptions={universities.map((u) => ({
            label: u.name,
            value: u.id,
          }))}
          selectedStageStatus={selectedStageStatus}
          onStageStatusChange={(val) => {
            setSelectedStageStatus(val);
            setCurrentPage(1);
          }}
          stageStatusOptions={statusFilterOptions(stageStatuses)}
          stageStatusLoading={stageStatusesLoading}
          showLifecycleFilter
          selectedLifecycle={selectedLifecycle}
          onLifecycleChange={(val) => {
            setSelectedLifecycle(val as "active" | "hold" | "cancel" | "all");
            setCurrentPage(1);
          }}
          activeFiltersCount={activeFiltersCount}
          onClearFilters={handleClearFilters}
          showFilters={showMobileFilters}
          onToggleFilters={() => setShowMobileFilters((v) => !v)}
        />
      </div>

      <div className={`border-t border-ub-border ${tableSectionPadding}`}>
        <ApplicationsTable
          returnTo={returnTo}
          sortScope="all"
          sort={sort}
          onSortChange={setSort}
          rows={paginatedApplications}
          loading={loading}
          error={error}
          onRetry={refetch}
          hrefFor={(id) => `/admin/applications/${id}`}
          ownership="advisor-and-manager"
          statusLabel={statusLabel}
          needsAction={needsAction}
          defaultDensity="compact"
          footer={
            <TablePagination
              currentPage={currentPage}
              onPageChange={setCurrentPage}
              itemsPerPage={itemsPerPage}
              itemCount={paginatedApplications.length}
              totalCount={total}
              itemLabel="results"
              loading={loading}
            />
          }
        />
      </div>
    </Card>
  );
};

export default ModernApplicationsTable;
