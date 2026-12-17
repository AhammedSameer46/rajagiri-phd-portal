import React from 'react'
import PortalLayout from '../components/PortalLayout'
import {
  HeroBanner,
  SurfaceCard,
  FilterChip,
  DataTable,
  StatusBadge,
  FieldBox,
  FooterNote,
} from '../components/UI'

const SCHOLARS = [
  {
    id: 'Scholar 001',
    dept: 'Psychology',
    guide: 'Guide A',
    status: 'Active',
    tone: 'green',
  },
  {
    id: 'Scholar 002',
    dept: 'Management Studies',
    guide: 'Guide B',
    status: 'Active',
    tone: 'green',
  },
  {
    id: 'Scholar 003',
    dept: 'Social Work',
    guide: '[Guide to confirm]',
    status: 'Pending',
    tone: 'amber',
  },
]

const REGISTRATION_DOCS = [
  'Admission Order',
  'University Registration Order',
  'Joining Report',
  'Permanent Registration',
  'Registration Number Verification',
  'Registration Confirmation',
  'Admission Batch Verification',
  'Full-time / Part-time Verification',
]

export default function CentreScholarsGuidesPage() {
  return (
    <PortalLayout role="centre" breadcrumb="Scholars & guides">
      <HeroBanner
        variant="light"
        eyebrow="DOCTORAL CENTRE WORKSPACE"
        title="Scholars & guides"
        subtitle="Manage scholar records, research guides and guide assignments."
        actionLabel="Add New Scholar"
      />

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-[#102E2F]">Scholar Directory</h2>
        <p className="mt-1 text-[12.5px] text-[#5B7778]">
          Filter scholar records by programme or guide.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <FilterChip>Department</FilterChip>
          <FilterChip>Admission year</FilterChip>
          <FilterChip>Study mode</FilterChip>
          <FilterChip>Search by Registration Number</FilterChip>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-2">
          <FilterChip>Import Scholar Data from Excel</FilterChip>
          <FilterChip>Export Scholar List</FilterChip>
          <FilterChip>Department-wise Scholar List</FilterChip>
          <FilterChip>Guide-wise Scholar List</FilterChip>
        </div>

        <div className="mt-4">
          <DataTable
            columns={[
              {
                label: 'Scholar / ID',
                key: 'id',
                cellClassName: 'font-semibold text-[#102E2F]',
              },
              { label: 'Department', key: 'dept' },
              { label: 'Assigned guide', key: 'guide' },
              {
                label: 'Status',
                render: (row) => <StatusBadge tone={row.tone}>{row.status}</StatusBadge>,
              },
            ]}
            rows={SCHOLARS}
          />
        </div>
      </SurfaceCard>

      <div className="grid gap-5 lg:grid-cols-12">
        <SurfaceCard className="lg:col-span-7">
          <h2 className="text-[17px] font-bold text-[#102E2F]">Guide directory</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-2.5 first:pt-1">
              <div className="text-[13px] font-bold text-[#133334]">Guide A</div>
              <div className="text-[12px] text-[#5B7778]">Psychology</div>
            </div>
            <div className="py-2.5">
              <div className="text-[13px] font-bold text-[#133334]">Guide B</div>
              <div className="text-[12px] text-[#5B7778]">Management Studies</div>
            </div>
          </div>

          <p className="mt-3 text-[12px] font-medium text-[#154B4C]">
            Selected guide: Guide A
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <FieldBox label="Guide Name" value="Guide A" />
            <FieldBox label="Department" value="Psychology" />
            <FieldBox label="Designation" value="[Official record]" />
            <FieldBox label="Institutional Email" value="[Official record]" />
            <FieldBox label="Contact Number" value="[Official record]" />
            <FieldBox
              label="University order assigning the guide"
              value="[Official record]"
            />
            <FieldBox label="Maximum Scholar Capacity" value="[Official record]" />
            <FieldBox label="Currently Assigned Scholars" value="[Official record]" />
            <FieldBox label="Available Scholar Capacity" value="[Official record]" />
            <FieldBox label="Co-Guide Details" value="[If applicable]" />
          </div>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-5">
          <h2 className="text-[17px] font-bold text-[#102E2F]">Registration checks</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-[#133334]">Admission record</div>
              <p className="mt-0.5 text-[12px] text-[#5B7778]">
                Check registration number, batch and study mode.
              </p>
            </div>
            <div className="py-3">
              <div className="text-[13px] font-bold text-[#133334]">Guide allotment</div>
              <p className="mt-0.5 text-[12px] text-[#5B7778]">
                Confirm the authorised assignment before saving.
              </p>
            </div>
          </div>

          <ul className="mt-2 list-disc space-y-2 pl-4 text-[12.5px] font-medium text-[#1F4243]">
            {REGISTRATION_DOCS.map((doc) => (
              <li key={doc}>{doc}</li>
            ))}
          </ul>
        </SurfaceCard>
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-[#102E2F]">Scholar record details</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <FilterChip>Edit Scholar Profile</FilterChip>
          <FilterChip>Scholar Transfer History</FilterChip>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <FieldBox label="Scholar ID" value="Scholar 001" />
          <FieldBox label="University Registration Number" value="[Official record]" />
          <FieldBox label="Scholar Name" value="[Official record]" />
          <FieldBox label="Gender" value="[Official record]" />
          <FieldBox label="Date of Birth" value="[Official record]" />
          <FieldBox label="Institutional Email" value="[Official record]" />
          <FieldBox label="Contact Number" value="[Official record]" />
          <FieldBox label="Department / Research Discipline" value="Psychology" />
          <FieldBox label="Admission Batch" value="[Official record]" />
          <FieldBox label="Admission Date" value="[Official record]" />
          <FieldBox label="Mode of Study" value="Full-time / Part-time" />
          <FieldBox label="Admission Category" value="[Official record]" />
          <FieldBox label="Fellowship Category" value="[Official record]" />
          <FieldBox label="Research Title" value="[Official record]" />
          <FieldBox label="Registration Status" value="Active" />
          <FieldBox label="Research Status" value="[Official record]" />
          <FieldBox label="Research Guide" value="Guide A" />
          <FieldBox label="Co-Guide" value="[If applicable]" />
        </div>
      </SurfaceCard>

      <FooterNote>
        Illustrative records · Official dates, counts and role permissions are configured by the
        institution.
      </FooterNote>
    </PortalLayout>
  )
}
