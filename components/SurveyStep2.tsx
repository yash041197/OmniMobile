import React from "react";
import { useFormContext } from "react-hook-form";
import { SurveyFormValues } from "../endpoints/survey_POST.schema";
import { NativeCheckbox } from "./NativeCheckbox";
import { NativeRadioGroup, NativeRadioItem } from "./NativeRadioGroup";
import { Input } from "./Input";
import { Label } from "./Label";
import styles from "./SurveySteps.module.css";

const timeValueOptions = ["Not valuable", "Somewhat valuable", "Very valuable", "Game-changing"];
const excitedFeaturesOptions = [
  "Smart calendar/reminders",
  "Payment/subscription management",
  "School/kids' activity tracking",
  "AI-powered email drafting",
  "Personalized to-do management",
  "Daily/weekly digest",
];

export const SurveyStep2 = () => {
  try {
    const formContext = useFormContext<SurveyFormValues>();
    
    // Defensive check for form context
    if (!formContext) {
      console.error("SurveyStep2: Form context not available");
      return (
        <div className={styles.stepContainer}>
          <h2 className={styles.stepTitle}>Loading...</h2>
          <p>Please wait while the form loads.</p>
        </div>
      );
    }

    const { register, setValue, watch, formState: { errors } } = formContext;
    
    // Defensive checks for form state
    const selectedFeatures = watch("excitedFeatures") || [];
    const timeValue = watch("timeValue") || "";
    
    // Validate that required functions exist
    if (!register || !setValue || !watch) {
      console.error("SurveyStep2: Form methods not available");
      return (
        <div className={styles.stepContainer}>
          <h2 className={styles.stepTitle}>Form Error</h2>
          <p>There was an issue loading the form. Please refresh the page.</p>
        </div>
      );
    }

    const handleFeatureChange = (feature: string, checked: boolean) => {
      try {
        // Defensive checks
        if (!feature || typeof feature !== 'string') {
          console.warn("SurveyStep2: Invalid feature provided to handleFeatureChange");
          return;
        }
        
        if (!Array.isArray(selectedFeatures)) {
          console.warn("SurveyStep2: selectedFeatures is not an array, resetting");
          setValue("excitedFeatures", [], { shouldValidate: true });
          return;
        }

        let newFeatures: string[];
        if (checked) {
          if (selectedFeatures.length < 3) {
            newFeatures = [...selectedFeatures, feature];
          } else {
            return; // Don't add if already at limit
          }
        } else {
          newFeatures = selectedFeatures.filter((f: string) => f !== feature);
        }
        
        if (setValue) {
          setValue("excitedFeatures", newFeatures, { shouldValidate: true });
        }
      } catch (error) {
        console.error("SurveyStep2: Error in handleFeatureChange:", error);
        // Try to recover by resetting the field
        if (setValue) {
          setValue("excitedFeatures", [], { shouldValidate: true });
        }
      }
    };

    return (
      <div className={styles.stepContainer}>
        <h2 className={styles.stepTitle}>Value of OmniPA</h2>

        <div className={styles.questionGroup}>
          <Label>3. Imagine OmniPA saves you 5+ hours every week. How valuable would that be?</Label>
          <NativeRadioGroup 
            name="timeValue"
            value={timeValue}
            onValueChange={(value) => {
              try {
                if (setValue && typeof value === 'string') {
                  setValue("timeValue", value, { shouldValidate: true });
                }
              } catch (error) {
                console.error("SurveyStep2: Error setting timeValue:", error);
              }
            }}
          >
            {timeValueOptions.map((option) => (
              <NativeRadioItem
                key={option}
                value={option}
                id={`value-${option}`}
                label={option}
              />
            ))}
          </NativeRadioGroup>
          {errors?.timeValue && <p className={styles.errorText}>{errors.timeValue.message}</p>}
        </div>

        <div className={styles.questionGroup}>
          <Label>4. Which features would you be most excited about? (Pick up to 3)</Label>
          <div className={styles.checkboxGrid}>
            {excitedFeaturesOptions.map((feature) => (
              <NativeCheckbox
                key={feature}
                id={`feature-${feature}`}
                label={feature}
                checked={Array.isArray(selectedFeatures) && selectedFeatures.includes(feature)}
                disabled={Array.isArray(selectedFeatures) && selectedFeatures.length >= 3 && !selectedFeatures.includes(feature)}
                onChange={(e) => {
                  try {
                    handleFeatureChange(feature, e.target.checked);
                  } catch (error) {
                    console.error("SurveyStep2: Error in checkbox onChange:", error);
                  }
                }}
              />
            ))}
          </div>
          {errors?.excitedFeatures && <p className={styles.errorText}>{errors.excitedFeatures.message}</p>}
        </div>

        <div className={styles.questionGroup}>
          <Label>5. What would you spend that extra time on?</Label>
          <Input 
            {...(register ? register("extraTimeUsage") : {})}
            placeholder="e.g., Family, hobbies, learning..."
            autoComplete="off"
            autoCapitalize="sentences"
          />
        </div>
      </div>
    );
  } catch (error) {
    console.error("SurveyStep2: Render error:", error);
    return (
      <div className={styles.stepContainer}>
        <h2 className={styles.stepTitle}>Error Loading Step</h2>
        <p>There was an issue loading this step. Please try refreshing the page.</p>
      </div>
    );
  }
};