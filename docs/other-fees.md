# Configurable Other Student Fees

The portal now stores school-specific payable items through the existing `portal_records` contract. Existing model names and finance records remain unchanged. Other fees use `module = finance` and `recordType = OtherFeeDefinition`, with the structured definition stored in the existing JSON payload.

## Supported fee definitions

| Fee type | Typical use | Additional fields |
|---|---|---|
| Uniform | School uniform or sportswear | Pieces and unit price |
| Textbooks | Required course books | Pieces and unit price |
| Notebooks | Exercise books | Notebook type, leaves, pieces, and unit price |
| PTA payment | Parent-teacher association charge | Description and price |
| Friday wear | Friday or cultural wear | Pieces and unit price |
| Cardigan | School cardigan or sweater | Pieces and unit price |
| Custom fee | Any school-defined charge | Custom name, description, pieces, and price |

Administrators can choose the fee category, rename the displayed fee, enter the amount in naira, specify the number of pieces, and add an explanation for families. Notebook definitions require both a notebook type, such as `Higher Education`, and a positive leaf count, such as `60`.

## Permissions and visibility

`saveOtherFee` and `updateOtherFeeStatus` are restricted to `super_admin` and `admin` accounts and are school-scoped. Fee definitions are saved active by default. Administrators can disable or re-enable a definition without deleting its history. Parents and students can read only active definitions through `listOtherFees`; inactive fee definitions remain visible to administrators for configuration history.

## User interface placement

The workflow is available under **Finance → Other student fees** within the existing grouped Finance workspace. The responsive setup form appears for administrators. Parent and student accounts receive a read-only list of active payable items, including the fee name, price, pieces, notebook specification, and description.

## Operational note

The release records fee definitions and student-facing payable summaries. It does not automatically create invoices for every student because applicability rules can differ by class, section, or student. A future invoice-assignment workflow can consume active definitions and create the existing `Invoice` records after the school confirms the applicable population.
