"use client";
import { TextButton } from "components/ub/core/buttons/TextButton";

import { useEffect, useState } from "react";
import FilterButton from "components/ub/core/buttons/FilterButton";
import { motion, useReducedMotion } from "framer-motion";
import { EASE, MICRO_DURATION } from "components/ub/core/motion/FadeIn";
import Drawer from "components/ub/feedback/dialogs/Drawer";
import Button from "components/ub/core/buttons/Button";
import SelectInput from "components/ub/forms/selection/SelectInput";
import SearchInput from "components/ub/forms/selection/SearchInput";
import FilterChip from "components/ub/data/badges/FilterChip";

interface Option {
  label: string;
  value: string;
}

const LIFECYCLE_OPTIONS: Option[] = [
  { label: "Active", value: "active" },
  { label: "Hold", value: "hold" },
  { label: "Cancelled", value: "cancel" },
];

interface ApplicationFilterBarProps {
  searchTerm: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;

  selectedStages: string;
  onStagesChange: (val: string) => void;
  stageOptions: Option[];
  showStageFilter?: boolean;

  selectedUniversity: string;
  onUniversityChange: (val: string) => void;
  universityOptions: Option[];

  selectedStageStatus: string;
  onStageStatusChange: (val: string) => void;
  stageStatusOptions: Option[];
  stageStatusLoading?: boolean;

  selectedLifecycle?: string;
  onLifecycleChange?: (val: string) => void;
  showLifecycleFilter?: boolean;
  selectedNextActor?: string;
  onNextActorChange?: (value: string) => void;
  /** Application fee status filter (to pay, under review, rejected, paid); shown when the handler is passed. */
  selectedApplicationFee?: string;
  onApplicationFeeChange?: (value: string) => void;
  applicationFeeOptions?: Option[];

  resultsCount?: number;

  activeFiltersCount: number;
  onClearFilters: () => void;
  showFilters: boolean;
  onToggleFilters: () => void;
}

export default function ApplicationFilterBar(props: ApplicationFilterBarProps) {
  const {
    showFilters,
    onToggleFilters,
    selectedStages,
    selectedUniversity,
    selectedStageStatus,
    selectedLifecycle = "all",
    showStageFilter = true,
    showLifecycleFilter = false,
    selectedNextActor = "all",
    selectedApplicationFee = "all",
  } = props;
  const reducedMotion = useReducedMotion();
  const [draft, setDraft] = useState({
    stage: selectedStages || "all",
    university: selectedUniversity || "all",
    status: selectedStageStatus || "all",
    lifecycle: selectedLifecycle,
    actor: selectedNextActor,
    fee: selectedApplicationFee,
  });
  useEffect(() => {
    if (showFilters)
      setDraft({
        stage: selectedStages || "all",
        university: selectedUniversity || "all",
        status: selectedStageStatus || "all",
        lifecycle: selectedLifecycle,
        actor: selectedNextActor,
        fee: selectedApplicationFee,
      });
  }, [
    showFilters,
    selectedStages,
    selectedUniversity,
    selectedStageStatus,
    selectedLifecycle,
    selectedNextActor,
    selectedApplicationFee,
  ]);
  const fields = [
    ...(props.onNextActorChange ? [{ key: "actor", label: "Next step belongs to", placeholder: "Any next actor", options: [
      { value: "advisor", label: "Advisor" },
      { value: "staff", label: "Unibexs" },
    ] }] : []),
    ...(showLifecycleFilter && props.onLifecycleChange
      ? [
          {
            key: "lifecycle",
            label: "Application status",
            options: LIFECYCLE_OPTIONS,
            placeholder: "Any status",
          },
        ]
      : []),
    ...(showStageFilter
      ? [
          {
            key: "stage",
            label: "Stage",
            options: props.stageOptions,
            placeholder: "All stages",
          },
        ]
      : []),
    {
      key: "university",
      label: "University",
      options: props.universityOptions,
      placeholder: "All universities",
    },
    {
      key: "status",
      label: "Stage status",
      options: props.stageStatusOptions,
      placeholder: props.stageStatusLoading
        ? "Loading statuses…"
        : "All stage statuses",
    },
    ...(props.onApplicationFeeChange && props.applicationFeeOptions
      ? [{ key: "fee", label: "Application fee", options: props.applicationFeeOptions, placeholder: "All application fees" }]
      : []),
  ];
  const selected = {
    stage: selectedStages || "all",
    university: selectedUniversity || "all",
    status: selectedStageStatus || "all",
    lifecycle: selectedLifecycle,
    actor: selectedNextActor,
    fee: selectedApplicationFee,
  };
  const change = (key: string, value: string) => {
    if (key === "stage") props.onStagesChange(value);
    if (key === "university") props.onUniversityChange(value);
    if (key === "status") props.onStageStatusChange(value);
    if (key === "lifecycle") props.onLifecycleChange?.(value);
    if (key === "actor") props.onNextActorChange?.(value);
    if (key === "fee") props.onApplicationFeeChange?.(value);
  };
  const apply = () => {
    if (showStageFilter) props.onStagesChange(draft.stage);
    props.onUniversityChange(draft.university);
    props.onLifecycleChange?.(draft.lifecycle);
    props.onStageStatusChange(draft.status);
    props.onNextActorChange?.(draft.actor);
    props.onApplicationFeeChange?.(draft.fee);
    onToggleFilters();
  };
  return (
    <div className="min-w-0">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {/* Search and filters share one row at every width. */}
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:min-w-[280px] sm:gap-3">
          <SearchInput
            value={props.searchTerm}
            onChange={props.onSearchChange}
            placeholder="Search applications"
            className="min-w-0 flex-1"
          />
          <FilterButton count={props.activeFiltersCount} onClick={onToggleFilters} expanded={showFilters} />
        </div>
        {props.resultsCount !== undefined && (
          <p role="status" className="text-ub-label-sm text-ub-text-secondary">
            {props.resultsCount.toLocaleString()} applications
          </p>
        )}
      </div>
      {showLifecycleFilter && (
        <p className="mt-3 text-ub-label-sm text-ub-text-secondary">
          Showing: {selectedLifecycle === "hold" ? "applications on hold" : `${LIFECYCLE_OPTIONS.find((option) => option.value === selectedLifecycle)?.label.toLowerCase() ?? "all"} applications`}
        </p>
      )}
      <div className="mt-3 flex flex-nowrap gap-2 overflow-x-auto pb-1 empty:hidden sm:flex-wrap">
        {fields
          .filter(
            ({ key }) =>
              selected[key] !== "all" &&
              selected[key] &&
              !(key === "lifecycle" && selected[key] === "active")
          )
          .map(({ key, label, options }) => (
            <FilterChip
              key={key}
              label={`${label}: ${
                options.find((option) => option.value === selected[key])
                  ?.label || selected[key]
              }`}
              onRemove={() =>
                change(key, key === "lifecycle" ? "active" : "all")
              }
            />
          ))}
        {props.activeFiltersCount > 0 && (
          <TextButton size="sm" onClick={props.onClearFilters} className="[@media(pointer:coarse)]:min-h-11">
            Clear filters
          </TextButton>
        )}
      </div>
      <Drawer
        open={showFilters}
        onClose={onToggleFilters}
        title="Filter applications"
        description="Narrow applications by next actor, university, stage and status."
        footer={
          <div className="grid w-full grid-cols-2 gap-3">
            <Button
              variant="secondary"
              text="Clear filters"
              onClick={() => {
                props.onClearFilters();
                onToggleFilters();
              }}
              className="min-h-[44px]"
            />
            <Button
              variant="primary"
              text="Apply filters"
              onClick={apply}
              disabled={props.stageStatusLoading}
              className="min-h-[44px]"
            />
          </div>
        }
      >
        <div className="space-y-5">
          {fields.map(({ key, label, options, placeholder }, index) => (
            <motion.div
              key={key}
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0 : MICRO_DURATION,
                delay: reducedMotion ? 0 : index * 0.025,
                ease: EASE,
              }}
            >
              <p className="mb-2 text-ub-label-md text-ub-text-primary">
                {label}
              </p>
              <SelectInput
                field={key}
                aria-label={label}
                options={[{ value: "all", label: placeholder }, ...options]}
                formData={draft}
                disabled={key === "status" && props.stageStatusLoading}
                className="min-h-[44px]"
                updateFormData={(_, value) =>
                  setDraft((previous) => ({
                    ...previous,
                    [key]: value,
                    ...(key === "stage" ? { status: "all" } : {}),
                  }))
                }
              />
            </motion.div>
          ))}
        </div>
      </Drawer>
    </div>
  );
}
