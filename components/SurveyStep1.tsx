import React from "react";
import { useFormContext } from "react-hook-form";
import { SurveyFormValues } from "../endpoints/survey_POST.schema";
import { NativeCheckbox } from "./NativeCheckbox";
import { NativeRadioGroup, NativeRadioItem } from "./NativeRadioGroup";
import { Input } from "./Input";
import { Label } from "./Label";
import styles from "./SurveySteps.module.css";

const stressfulTaskOptions = [
  "Bills/payments",
  "Kids' school activities",
  "Emails/messages",
  "Appointments/deadlines",
  "Organizing to-do lists",
  "Research/information gathering",
];

const currentHandlingOptions = [
  "Digital assistant",
  "Calendar/planner app",
  "Pen & paper/memory",
  "Get help from someone else",
  "Other",
];

export const SurveyStep1 = () => {
  const { register, setValue, watch, formState: { errors } } = useFormContext<SurveyFormValues>();
  const selectedTasks = watch("stressfulTasks") || [];
  const selectedHandling = watch("currentHandling") || [];

  const handleTaskChange = (task: string, checked: boolean) => {
    let newTasks: string[];
    if (checked) {
      if (selectedTasks.length < 3) {
        newTasks = [...selectedTasks, task];
      } else {
        return; // Don't add if already at limit
      }
    } else {
      newTasks = selectedTasks.filter((t: string) => t !== task);
    }
    setValue("stressfulTasks", newTasks, { shouldValidate: true });
  };

  const handleHandlingChange = (option: string, checked: boolean) => {
    let newHandling: string[];
    if (checked) {
      if (selectedHandling.length < 2) {
        newHandling = [...selectedHandling, option];
      } else {
        return; // Don't add if already at limit
      }
    } else {
      newHandling = selectedHandling.filter((h: string) => h !== option);
    }
    setValue("currentHandling", newHandling, { shouldValidate: true });
  };

  return (
    <div className={styles.stepContainer}>
      <h2 className={styles.stepTitle}>Daily Life & Pain Points</h2>
      
      <div className={styles.questionGroup}>
        <Label>1. Which tasks do you find most stressful? (Pick up to 3)</Label>
        <div className={styles.checkboxGrid}>
          {stressfulTaskOptions.map((task) => (
            <NativeCheckbox
              key={task}
              id={`task-${task}`}
              label={task}
              checked={selectedTasks.includes(task)}
              disabled={selectedTasks.length >= 3 && !selectedTasks.includes(task)}
              onChange={(e) => handleTaskChange(task, e.target.checked)}
            />
          ))}
          <NativeCheckbox
            id="task-other"
            label="Other (specify)"
            checked={selectedTasks.includes("other")}
            disabled={selectedTasks.length >= 3 && !selectedTasks.includes("other")}
            onChange={(e) => handleTaskChange("other", e.target.checked)}
          />
        </div>
        {selectedTasks.includes("other") && (
          <Input 
            {...register("stressfulTasksOther")}
            placeholder="Please specify"
            className={styles.otherInput}
            autoComplete="off"
            autoCapitalize="sentences"
          />
        )}
        {errors.stressfulTasks && <p className={styles.errorText}>{errors.stressfulTasks.message}</p>}
      </div>

      <div className={styles.questionGroup}>
        <Label>2. How do you currently handle these tasks? (Pick up to 2)</Label>
        <div className={styles.checkboxGrid}>
          {currentHandlingOptions.map((option) => (
            <NativeCheckbox
              key={option}
              id={`handle-${option}`}
              label={option}
              checked={selectedHandling.includes(option)}
              disabled={selectedHandling.length >= 2 && !selectedHandling.includes(option)}
              onChange={(e) => handleHandlingChange(option, e.target.checked)}
            />
          ))}
        </div>
        {errors.currentHandling && <p className={styles.errorText}>{errors.currentHandling.message}</p>}
      </div>
    </div>
  );
};