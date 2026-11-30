"use client";

import React, { useState, useMemo, useEffect } from "react";
import { GraduationCap, AlertCircle } from 'lucide-react';
import ProgramCard from "components/ub/data/cards/ProgramCard";

import Loading from "components/ub/feedback/states/Loading";
import NoMessagesFound from "components/ub/feedback/states/NoMessagesFound";
import EmptyData from "components/ub/feedback/states/EmptyData";
import CatalogueQuotaNotice from "features/programs/components/shared/CatalogueQuotaNotice";

import { usePrograms, useStates } from "features/programs/hooks";
import { useAllFields } from "features/knowledge-hub/field-of-study/hooks";
import { useAllQualifications } from "features/knowledge-hub/qualifications/hooks";
import { useUniversities } from "features/universities/hooks";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import ProgramFilterPanel from "features/programs/components/shared/filters/ProgramFilterPanel";
import { nextIntakeMonth, resolveIntakeDate } from "features/programs/utils/intakeMonths";
import CardGridPagination from "components/ub/data/cards/CardGridPagination";

const ITEMS_PER_PAGE = 9;

interface ProgramsCardsProps {
  basePath?: string;
  showApplyAction?: boolean;
}

const ProgramsCards = ({ basePath = "/partner", showApplyAction = true }: ProgramsCardsProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(() => searchParams.get("search") ?? "");
  const [debouncedSearch, setDebouncedSearch] = useState(() => searchParams.get("search") ?? "");
  const [currentPage, setCurrentPage] = useState(() => Number(searchParams.get("page")) || 1);

  const [selectedState, setSelectedState] = useState<string>(() => searchParams.get("state_id") ?? "all");
  const [selectedField, setSelectedField] = useState<string>(() => searchParams.get("field_of_study_id") ?? "all");
  const [selectedUniversity, setSelectedUniversity] = useState<string>(() => searchParams.get("university_id") ?? "all");
  const [selectedQualId, setSelectedQualId] = useState<string | null>(() => searchParams.get("qualification_id"));
  const [hasScholarship, setHasScholarship] = useState<string>(() => searchParams.get("has_scholarship") ?? "all");
  const [courseType, setCourseType] = useState<string>(() => searchParams.get("course_type") ?? "all");
  const [classType, setClassType] = useState<string>(() => searchParams.get("class_type") ?? "all");
  const [applicationFee, setApplicationFee] = useState<string>(() => (searchParams.get("has_application_fee") === "false" ? "none" : "all"));
  const [sortBy, setSortBy] = useState<string>(() => searchParams.get("sort_by") ?? "all");

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchTerm]);

  // Keep the URL in sync with filter/search/sort/page state so it's
  // shareable and bookmarkable, and survives a refresh.
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (selectedState !== "all") params.set("state_id", selectedState);
    if (selectedField !== "all") params.set("field_of_study_id", selectedField);
    if (selectedUniversity !== "all") params.set("university_id", selectedUniversity);
    if (selectedQualId) params.set("qualification_id", selectedQualId);
    if (hasScholarship !== "all") params.set("has_scholarship", hasScholarship);
    if (courseType !== "all") params.set("course_type", courseType);
    if (classType !== "all") params.set("class_type", classType);
    if (applicationFee === "none") params.set("has_application_fee", "false");
    if (sortBy !== "all") params.set("sort_by", sortBy);
    if (currentPage > 1) params.set("page", String(currentPage));

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [debouncedSearch, selectedState, selectedField, selectedUniversity, selectedQualId, hasScholarship, courseType, classType, applicationFee, sortBy, currentPage, pathname, router]);

  const { states } = useStates();
  const { fields } = useAllFields();
  const { qualifications } = useAllQualifications();
  const { universities } = useUniversities();

  const fieldOptions = useMemo(() => fields.map((f) => ({ label: f.name, value: f.id })), [fields]);
  const universityOptions = useMemo(() => universities.map((u) => ({ label: u.name, value: u.id })), [universities]);
  const stateOptions = useMemo(() => states.map((s) => ({ label: s.name, value: s.id })), [states]);
  const qualificationOptions = useMemo(() => qualifications.map((q) => ({ label: q.name, value: q.id })), [qualifications]);

  const {
    programs,
    total,
    loading: programsLoading,
    isFetching: programsFetching,
    error: programsError,
    quota: programsQuota,
    refetch: refetchPrograms,
  } = usePrograms({
    search: debouncedSearch || undefined,
    field_of_study_id: selectedField !== "all" ? selectedField : undefined,
    qualification_id: selectedQualId ?? undefined,
    state_id: selectedState !== "all" ? selectedState : undefined,
    university_id: selectedUniversity !== "all" ? selectedUniversity : undefined,
    has_scholarship: hasScholarship === "true" ? true : hasScholarship === "false" ? false : undefined,
    course_type: courseType !== "all" ? (courseType as "course_work" | "research" | "mixed_mode") : undefined,
    class_type: classType !== "all" ? (classType as "physical" | "online") : undefined,
    has_application_fee: applicationFee === "none" ? false : undefined,
    sort_by: sortBy !== "all" ? (sortBy as "commission_asc" | "commission_desc" | "tuition_asc" | "tuition_desc") : undefined,
    page: currentPage,
    page_size: ITEMS_PER_PAGE,
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  // Scoped to the 5 dropdown filters only — search and sort are separate,
  // independently-controlled UI and aren't cleared by this.
  const clearAllFilters = () => {
    setSelectedState("all");
    setSelectedField("all");
    setSelectedUniversity("all");
    setSelectedQualId(null);
    setHasScholarship("all");
    setCourseType("all");
    setClassType("all");
    setApplicationFee("all");
    setCurrentPage(1);
  };

  return (
    <div className="mt-6 overflow-hidden text-p2">
      <div className="relative mb-8 overflow-hidden rounded-lg border border-ub-border bg-ub-surface ">

      <div className="relative border-b border-ub-border">
          <div className="flex flex-col gap-6 rounded-t-xl md:flex-row md:items-center md:justify-between p-6 border-b border-ub-border">
            <div>
              <p className="mt-1 text-sm text-ub-text-secondary">
                {basePath === "/partner" ? "Find a program for your student." : "Explore and manage programs, universities, and learning resources."}
              </p>
            </div>
          </div>

          <div className="p-6 border-b border-ub-border">

            <ProgramFilterPanel
            searchTerm={searchTerm}
            onSearchChange={handleSearchChange}
            searchPlaceholder="Search by university, program, or level..."
            stateOptions={stateOptions}
            fieldOptions={fieldOptions}
            universityOptions={universityOptions}
            qualificationOptions={qualificationOptions}
            filters={{
              state: selectedState,
              field: selectedField,
              university: selectedUniversity,
              qualId: selectedQualId,
              scholarship: hasScholarship,
              courseType,
              classType,
              applicationFee,
            }}
            onApplyFilters={(values) => {
              setSelectedState(values.state);
              setSelectedField(values.field);
              setSelectedUniversity(values.university);
              setSelectedQualId(values.qualId);
              setHasScholarship(values.scholarship);
              setCourseType(values.courseType);
              setClassType(values.classType);
              setApplicationFee(values.applicationFee ?? "all");
              setCurrentPage(1);
            }}
            onRemoveFilter={(key) => {
              if (key === "state") setSelectedState("all");
              if (key === "field") setSelectedField("all");
              if (key === "university") setSelectedUniversity("all");
              if (key === "qualId") setSelectedQualId(null);
              if (key === "scholarship") setHasScholarship("all");
              if (key === "courseType") setCourseType("all");
              if (key === "classType") setClassType("all");
              if (key === "applicationFee") setApplicationFee("all");
              setCurrentPage(1);
            }}
            onClearAll={clearAllFilters}
            sortBy={sortBy}
            onSortChange={(value) => { setSortBy(value); setCurrentPage(1); }}
          />

          </div>

        </div>

        <div className="block">
          {programsLoading && <Loading text="Fetching programs data..." />}

          {/* The partner's daily catalogue quota is used up (UBX-425): a limit, not a failure. */}
          {programsQuota && !programsLoading && <CatalogueQuotaNotice quota={programsQuota} />}

          {programsError && !programsQuota && !programsLoading && (
            <EmptyData
              icon={AlertCircle}
              color="red"
              title="Couldn't load programs"
              subtitle={programsError}
              action={
                <button
                  type="button"
                  onClick={refetchPrograms}
                  className="rounded-ub-full bg-ub-action-primary px-4 py-2 text-sm font-medium text-ub-action-primary-text transition-colors hover:bg-ub-action-primary-hover"
                >
                  Try again
                </button>
              }
            />
          )}

          {!programsError &&
            !programsLoading &&
            programs.length === 0 && (
              <NoMessagesFound
                title="No programs found"
                subtitle="Try adjusting your search or filters."
                icon={<GraduationCap className="h-8 w-8 text-ub-text-tertiary" />}
              />
            )}

          {!programsError && programs.length > 0 && (
            <div className="block">
              <div className={`grid grid-cols-1 gap-4 p-3 sm:p-6 md:grid-cols-2 lg:grid-cols-3 transition-opacity duration-150 ${programsFetching && !programsLoading ? "opacity-50 pointer-events-none" : ""}`}>
                {programs.map((program) => (
                  <ProgramCard
                    key={program.id}
                    program={program}
                    showVisibility={basePath !== "/partner"}
                    href={`${basePath}/knowledge-hub/${program.id}`}
                    applyHref={showApplyAction ? {
                      pathname: "/partner/applications/apply-for-program",
                      query: {
                        program_id: program.id,
                        university_id: program.university.id,
                        intake_date: (() => {
                          const month = program.next_intake_month ?? nextIntakeMonth(program.intake_months) ?? nextIntakeMonth(program.university.intake_months);
                          return month ? resolveIntakeDate(month) : new Date().toISOString().split("T")[0];
                        })(),
                      },
                    } : undefined}
                  />
                ))}
              </div>

              <CardGridPagination
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                itemsPerPage={ITEMS_PER_PAGE}
                totalCount={total}
                itemLabel="programs"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgramsCards;
