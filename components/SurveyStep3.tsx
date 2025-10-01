import React from "react";
import { useFormContext } from "react-hook-form";
import { SurveyFormValues } from "../endpoints/survey_POST.schema";
import { NativeRadioGroup, NativeRadioItem } from "./NativeRadioGroup";
import { Label } from "./Label";
import styles from "./SurveySteps.module.css";

const pricingOptions = [
  "£0 (only if free)",
  "£5–£9/month",
  "£10–£19/month",
  "£20–£29/month",
  "£30+/month",
];

const paymentOptions = [
  "Free version with limited features",
  "Paid subscription with full features",
  "One-time purchase",
];

export const SurveyStep3 = () => {
  const { setValue, watch, formState: { errors } } = useFormContext<SurveyFormValues>();
  const pricingPreference = watch("pricingPreference");
  const paymentPreference = watch("paymentPreference");

  return (
    <div className={styles.stepContainer}>
      <h2 className={styles.stepTitle}>Willingness to Pay</h2>

      <div className={styles.questionGroup}>
        <Label>6. How much would you be comfortable paying?</Label>
        <NativeRadioGroup 
          name="pricingPreference"
          value={pricingPreference}
          onValueChange={(value) => setValue("pricingPreference", value, { shouldValidate: true })}
        >
          {pricingOptions.map((option) => (
            <NativeRadioItem
              key={option}
              value={option}
              id={`price-${option}`}
              label={option}
            />
          ))}
        </NativeRadioGroup>
        {errors.pricingPreference && <p className={styles.errorText}>{errors.pricingPreference.message}</p>}
      </div>

      <div className={styles.questionGroup}>
        <Label>7. Which option would you prefer?</Label>
        <NativeRadioGroup 
          name="paymentPreference"
          value={paymentPreference}
          onValueChange={(value) => setValue("paymentPreference", value, { shouldValidate: true })}
        >
          {paymentOptions.map((option) => (
            <NativeRadioItem
              key={option}
              value={option}
              id={`payment-${option}`}
              label={option}
            />
          ))}
        </NativeRadioGroup>
        {errors.paymentPreference && <p className={styles.errorText}>{errors.paymentPreference.message}</p>}
      </div>
    </div>
  );
};