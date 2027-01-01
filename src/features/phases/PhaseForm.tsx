import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/button/Button";
import { InstructionBox } from "@/components/instructionBox/InstructionBox";
import FormValidator from "@/components/form/FormValidator";
import { Input } from "@/components/input/Input";
import { Select } from "@/components/input/Select";
import type { FormRules } from "@/types/form";
import type { CreatePhaseRequest, PhaseType } from "@/types/phases";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";
import type { SelectOption } from "@/components/input/types";
import { useMessages } from "@/i18n/locale";
import { phases } from "@/i18n/messages/phases";
import { isValidPhaseOrder } from "./order";

interface PhaseFormProps {
  initialValues?: Partial<CreatePhaseRequest>;
  /** Order to prefill once it is known. Never replaces a value the admin has typed. */
  suggestedOrder?: number;
  /** Explains why there is no suggestion. */
  orderNotice?: string;
  onSubmit?: (data: CreatePhaseRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const PHASE_TYPES: PhaseType[] = ["group", "knockout", "playoff"];

export const PhaseForm = (props: PhaseFormProps) => {
  const {
    initialValues,
    suggestedOrder,
    orderNotice,
    onSubmit,
    onCancel,
    isSubmitting = false,
  } = props;

  const t = useMessages(phases);
  const phaseTypeOptions: SelectOption<PhaseType>[] = PHASE_TYPES.map((value) => ({
    value,
    label: t.types[value],
  }));

  const orderHelpId = useId();
  const form = useForm({
    defaultValues: {
      name: initialValues?.name ?? "",
      phase_type: initialValues?.phase_type ?? ("group" as PhaseType),
      // Kept as typed, so "-1" or "1.5" is rejected instead of being turned into another number.
      sequence: initialValues?.sequence?.toString() ?? "",
    },
    onSubmit: async ({ value }) => {
      onSubmit?.({ ...value, sequence: Number(value.sequence) });
    },
  });

  const isOrderEdited = useRef(false);

  useEffect(() => {
    if (suggestedOrder === undefined || isOrderEdited.current) return;
    form.setFieldValue("sequence", String(suggestedOrder), { dontUpdateMeta: true });
  }, [form, suggestedOrder]);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
      className="flex flex-col gap-4"
    >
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
                label={t.form.name}
                placeholder={t.form.namePlaceholder}
                direction="row"
                error={errorText}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field
        name="phase_type"
        children={(field) => (
          <Select<PhaseType>
            name={field.name}
            value={field.state.value}
            onChange={(value) => field.handleChange(value)}
            options={phaseTypeOptions}
            label={t.form.type}
            placeholder={t.form.typePlaceholder}
            direction="row"
          />
        )}
      />

      <InstructionBox
        id={orderHelpId}
        sections={[
          {
            title: t.form.orderHelpTitle,
            body: orderNotice ? `${t.form.orderHelp} ${orderNotice}` : t.form.orderHelp,
          },
        ]}
      />
      <form.Field
        name="sequence"
        validators={{
          onChange: (e) => (isValidPhaseOrder(e.value) ? undefined : "phaseOrder"),
        }}
        children={(field) => {
          const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

          return (
            <Input
              name={field.name}
              value={field.state.value}
              onChange={(e) => {
                isOrderEdited.current = true;
                field.handleChange(e.target.value);
              }}
              type="text"
              inputMode="numeric"
              label={t.form.order}
              placeholder={t.form.orderPlaceholder}
              direction="row"
              error={isInvalid ? t.form.orderInvalid : ""}
              inputAttributes={{
                "aria-invalid": isInvalid,
                "aria-describedby": `${orderHelpId}${isInvalid ? ` ${field.name}-error` : ""}`,
              }}
            />
          );
        }}
      />

      <div className="flex gap-2 justify-end">
        <Button variant="outlined" onClick={onCancel} isLoading={isSubmitting}>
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
    </form>
  );
};
