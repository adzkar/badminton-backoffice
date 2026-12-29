import { Button } from "@/components/button/Button";
import FormValidator from "@/components/form/FormValidator";
import { DatePicker } from "@/components/input/DatePicker";
import { Input } from "@/components/input/Input";
import { InputNumber } from "@/components/input/InputNumber";
import { Select } from "@/components/input/Select";
import type { FormRules } from "@/types/form";
import type { TournamentRequest, TournamentStatus } from "@/types/tournaments";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";
import { useMessages } from "@/i18n/locale";
import { tournaments } from "@/i18n/messages/tournaments";

interface TournamentFormProps {
  initialValues?: Partial<TournamentRequest>;
  onSubmit?: (data: TournamentRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const STATUSES: TournamentStatus[] = ["draft", "upcoming", "active", "completed", "cancelled"];

export const TournamentForm = (props: TournamentFormProps) => {
  const { initialValues, onSubmit, onCancel, isSubmitting = false } = props;

  const t = useMessages(tournaments);
  const statusOptions = STATUSES.map((value) => ({ value, label: t.statuses[value] }));

  const form = useForm({
    defaultValues: {
      name: initialValues?.name ?? "",
      started_at: initialValues?.started_at ?? "",
      ended_at: initialValues?.ended_at ?? "",
      registration_fee: initialValues?.registration_fee ?? 0,
      shuttle_deposit: initialValues?.shuttle_deposit ?? 0,
      shuttle_price: initialValues?.shuttle_price ?? 0,
      status: initialValues?.status ?? "draft",
    } satisfies TournamentRequest,
    onSubmit: async ({ value }) => {
      onSubmit?.(value);
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
      className="flex flex-col gap-4"
    >
      <fieldset disabled={isSubmitting} className="contents">
        <form.Field
          name="name"
          validators={{ onChange: (e) => validator(e.value, ["required"]) }}
          children={(field) => (
            <FormValidator
              validationKey={field.state.meta.errors.join(",") as FormRules}
              fieldAPI={field}
            >
              {(errorText) => (
                <Input
                  name={field.name}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  label={t.fields.name}
                  placeholder={t.form.namePlaceholder}
                  direction="row"
                  error={errorText}
                />
              )}
            </FormValidator>
          )}
        />

        <form.Field
          name="started_at"
          validators={{ onChange: (e) => validator(e.value, ["required"]) }}
          children={(field) => (
            <FormValidator
              validationKey={field.state.meta.errors.join(",") as FormRules}
              fieldAPI={field}
            >
              {(errorText) => (
                <DatePicker
                  name={field.name}
                  value={field.state.value ? new Date(field.state.value) : null}
                  onChange={(date) => field.handleChange(date ? date.toISOString() : "")}
                  label={t.fields.startDate}
                  placeholder={t.form.startPlaceholder}
                  direction="row"
                  isClearable
                  error={errorText}
                />
              )}
            </FormValidator>
          )}
        />

        <form.Field
          name="ended_at"
          validators={{ onChange: (e) => validator(e.value, ["required"]) }}
          children={(field) => (
            <FormValidator
              validationKey={field.state.meta.errors.join(",") as FormRules}
              fieldAPI={field}
            >
              {(errorText) => (
                <DatePicker
                  name={field.name}
                  value={field.state.value ? new Date(field.state.value) : null}
                  onChange={(date) => field.handleChange(date ? date.toISOString() : "")}
                  label={t.fields.endDate}
                  placeholder={t.form.endPlaceholder}
                  direction="row"
                  isClearable
                  error={errorText}
                />
              )}
            </FormValidator>
          )}
        />

        <form.Field
          name="registration_fee"
          validators={{
            onChange: (e) => validator(String(e.value), ["required"]),
          }}
          children={(field) => (
            <FormValidator
              validationKey={field.state.meta.errors.join(",") as FormRules}
              fieldAPI={field}
            >
              {(errorText) => (
                <InputNumber
                  name={field.name}
                  value={field.state.value ?? 0}
                  onChange={(value) => field.handleChange(value)}
                  label={t.fields.registrationFee}
                  placeholder="0"
                  direction="row"
                  error={errorText}
                />
              )}
            </FormValidator>
          )}
        />

        <form.Field
          name="shuttle_deposit"
          validators={{
            onChange: (e) => validator(String(e.value), ["required"]),
          }}
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

            return (
              <FormValidator
                validationKey={field.state.meta.errors.join(",") as FormRules}
                fieldAPI={field}
              >
                {(errorText) => (
                  <InputNumber
                    name={field.name}
                    value={field.state.value ?? 0}
                    onChange={(value) => field.handleChange(value)}
                    label={t.fields.shuttleDeposit}
                    placeholder="0"
                    direction="row"
                    error={errorText}
                    message={t.form.shuttleDepositHelp}
                    inputAttributes={{
                      "aria-invalid": isInvalid,
                      "aria-describedby": `${field.name}-message${isInvalid ? ` ${field.name}-error` : ""}`,
                    }}
                  />
                )}
              </FormValidator>
            );
          }}
        />

        <form.Field
          name="shuttle_price"
          validators={{
            onChange: (e) => validator(String(e.value), ["required"]),
          }}
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

            return (
              <FormValidator
                validationKey={field.state.meta.errors.join(",") as FormRules}
                fieldAPI={field}
              >
                {(errorText) => (
                  <InputNumber
                    name={field.name}
                    value={field.state.value ?? 0}
                    onChange={(value) => field.handleChange(value)}
                    label={t.fields.shuttlePrice}
                    placeholder="0"
                    direction="row"
                    error={errorText}
                    message={t.form.shuttlePriceHelp}
                    inputAttributes={{
                      "aria-invalid": isInvalid,
                      "aria-describedby": `${field.name}-message${isInvalid ? ` ${field.name}-error` : ""}`,
                    }}
                  />
                )}
              </FormValidator>
            );
          }}
        />

        <form.Field name="status">
          {(field) => (
            <Select
              name={field.name}
              value={field.state.value}
              options={statusOptions}
              onChange={(value) => field.handleChange(value)}
              label={t.fields.status}
              direction="row"
            />
          )}
        </form.Field>

        <div className="flex gap-2 justify-end">
          <Button variant="outlined" onClick={onCancel} disabled={isSubmitting}>
            {t.cancel}
          </Button>
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
            children={([canSubmit, isSubmittingState]) => (
              <Button
                type="submit"
                disabled={!canSubmit}
                isLoading={(isSubmittingState as boolean) || isSubmitting}
              >
                {t.save}
              </Button>
            )}
          />
        </div>
      </fieldset>
    </form>
  );
};
