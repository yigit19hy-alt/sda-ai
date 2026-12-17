"""Page content for the Contractor Billing demo (used by build.py)."""

ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10a1 1 0 0 1 1 1v17l-3-2-3 2-3-2-3 2V4a1 1 0 0 1 1-1z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>'

USE_CASE = dict(slug="project-billing", name="Contractor billing", label="Finance",
    title="Contractor Billing Portal Demo: Monthly Statements, Timesheets, Payment Terms & Approval",
    meta="Try an interactive contractor billing demo: freelancers submit a monthly statement with hours, travel expenses and PDF timesheets, choose payment terms with early-payment discount, and the billing team approves it for payment.",
    h1="Contractor billing, from timesheet to approved statement.",
    lede="One portal for freelancers and the billing team: contractors bill a project month in five guided steps with hours, travel expenses, timesheets and payment terms, and the billing team checks each statement and approves it for payment or returns it with a comment.",
    card="Monthly statements in five steps: hours, travel expenses, PDF timesheets, payment terms with discount and approval by the billing team.",
    how=[("Bill a month in five steps", "As the contractor, choose the project, the month and your payment terms, enter hours and travel expenses and add your timesheets. Totals, VAT and early-payment discount update as you type."),
         ("Close a month without work", "No services in a month? Report it with one click. The month is closed and nobody has to chase a missing timesheet."),
         ("Approve or return", "As the billing team, open a statement, check the lines and attachments, then approve it for payment or return it with a comment. The contractor corrects it and submits again.")],
    services=["custom-software", "workflow-automation", "sap-integration"],
    cta="Want this for your finance team?")
