import React from "react";
import { useFormContext } from "react-hook-form";
import { SurveyFormValues } from "../endpoints/survey_POST.schema";
import { NativeRadioGroup, NativeRadioItem } from "./NativeRadioGroup";
import { Label } from "./Label";
import styles from "./SurveySteps.module.css";

const earlyAccessOptions = [
  { label: "Yes, add me to the waiting list", value: "true" },
  { label: "Not right now", value: "false" },
];

export const SurveyStep4 = () => {
  const { setValue, watch, formState: { errors } } = useFormContext<SurveyFormValues>();
  const wantsEarlyAccess = watch("wantsEarlyAccess");

  return (
    <div className={styles.stepContainer}>
      <h2 className={styles.stepTitle}>Early Access</h2>

      <div className={styles.questionGroup}>
        <Label>8. Would you like early access?</Label>
        <NativeRadioGroup 
          name="wantsEarlyAccess"
          value={wantsEarlyAccess ? "true" : "false"}
          onValueChange={(value) => {
            const boolValue = value === 'true';
            setValue("wantsEarlyAccess", boolValue, { shouldValidate: true });
          }}
        >
          {earlyAccessOptions.map((option) => (
            <NativeRadioItem
              key={option.value}
              value={option.value}
              id={`access-${option.value}`}
              label={option.label}
            />
          ))}
        </NativeRadioGroup>
        {errors.wantsEarlyAccess && <p className={styles.errorText}>{errors.wantsEarlyAccess.message}</p>}
      </div>
    </div>
  );
};