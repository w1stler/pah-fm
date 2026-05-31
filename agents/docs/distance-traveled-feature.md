# Distance traveled feature notes

Last updated: 2026-05-31

## Client request

Add an automatically calculated value for distance traveled:

```text
distance = km_end - km_start
```

The app already asks drivers for odometer value at the beginning and end of a
drive.

## Existing behavior found locally

### Backend

`backend/fleet_management/models.py`:

- `Drive.start_mileage`
- `Drive.end_mileage`
- `Drive.diff_mileage` property returns `end_mileage - start_mileage`.
- `Drive.fuel_consumption` already uses the same distance concept.

`backend/fleet_management/tests/test_drives.py`:

- `test_diff_mileage` covers the model property.

Current gap:

- `DriveSerializer` does not expose `diff_mileage` in API responses.

### Vue frontend

`frontend/src/views/DriveFormView.vue`:

- Computes `distance()` as `endMileage - startMileage`.
- Displays it with `drive_form.distance_traveled`.
- Clamps non-positive display values to `0`.
- Validates that start mileage must be lower than end mileage before continuing.

Production status:

- Vue is the current production frontend.
- Current Vue behavior should be treated as the business logic contract.

Current gap:

- Need confirm active country languages and whether the label is acceptable.
- Need executable E2E coverage so React and package updates preserve this
  behavior.

### React frontend

`frontend-react/src/views/Drive/components/DriveForm/index.jsx`:

- Computes `traveledDistance` as
  `Math.max(formik.values.endMileage - formik.values.startMileage, 0)`.
- Displays `{distance} km traveled` style text through Transifex source strings.
- Validates ending mileage against starting mileage.

Current gap:

- React branch is large and should not be released as a unit.
- React may currently differ from Vue and should be corrected to Vue behavior
  unless product owners explicitly approve a business logic change.
- Need tests and parity review before using React behavior for rollout.

## Product decisions needed

- Should the calculated value be displayed only while filling the form, or also
  on saved drive details/history/admin/export?
- Should users see `0 km` until both fields are filled, or should the field stay
  blank until both values exist?
- Should equal start and end mileage be valid? Vue currently rejects
  `startMileage >= endMileage`; React currently allows equal values.
- What should happen if end mileage is lower than start mileage: show `0`, show
  an error only, or show the negative value for debugging?
- What user-facing label should be used in each supported language?

## Implementation preference

Start with display-only UI if the product request is limited to the add-drive
form. Add a backend read-only field only if saved drive views, exports, admin,
or API consumers need the value.

Do not store the calculated distance in the database unless there is a clear
audit or reporting requirement. Storing it creates consistency risk when
odometer values are corrected.

Preserve Vue behavior first. If React currently allows or displays a different
case, treat that as a React parity gap rather than a product decision.
