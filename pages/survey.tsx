import React, { useState, useEffect, useRef } from "react";
import { Helmet } from "react-helmet";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle, Loader2, FileText, Users, Target, TrendingUp, Star, Save } from "lucide-react";

import { Button } from "../components/Button";
import { Progress } from "../components/Progress";
import { Input } from "../components/Input";
import { useAuth } from "../helpers/useAuth";
import { useSubmitSurvey } from "../helpers/useSubmitSurvey";
import { useDraftSaving } from "../helpers/useDraftSaving";
import { useIsMobile } from "../helpers/useIsMobile";
import { SurveyFormValues, schema as surveySchema } from "../endpoints/survey_POST.schema";
import { SurveyStep1 } from "../components/SurveyStep1";
import { SurveyStep2 } from "../components/SurveyStep2";
import { SurveyStep3 } from "../components/SurveyStep3";
import { SurveyStep4 } from "../components/SurveyStep4";
import { SurveyErrorBoundary } from "../components/SurveyErrorBoundary";

import styles from "./survey.module.css";

const totalSteps = 5; // Added email step

function SurveyPageContent() {
  const [step, setStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const navigate = useNavigate();
  const { authState } = useAuth();
  const [searchParams] = useSearchParams();
  const emailFromUrl = searchParams.get('email');
  const pageRef = useRef<HTMLDivElement>(null);
  const floatingElementsRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  const { mutate: submitSurvey, isPending, error: submitError } = useSubmitSurvey({
    onSuccess: () => {
      draftSaving.handleSubmit(); // Clear draft on successful submission
      setIsSubmitted(true);
    },
    onError: (error) => {
      console.error("Survey submission failed:", error);
      // Check for version mismatch and handle appropriately
      if ((error as any)?.versionMismatch) {
        console.warn("Version mismatch in survey submission, consider cache refresh");
      }
      // Error handling is now done in useSubmitSurvey with toast
    },
  });

  const methods = useForm<SurveyFormValues>({
    resolver: zodResolver(surveySchema),
    mode: "onChange",
    defaultValues: {
      email: authState.type === "authenticated" ? authState.user.email : (emailFromUrl || ""),
      stressfulTasks: [],
      stressfulTasksOther: "",
      currentHandling: [],
      timeValue: "",
      excitedFeatures: [],
      extraTimeUsage: "",
      pricingPreference: "",
      paymentPreference: "",
      wantsEarlyAccess: false,
    },
  });

  // Draft saving functionality
  const draftSaving = useDraftSaving<SurveyFormValues>({
    key: "survey-form",
    debounceMs: 1500,
    onRestore: (data) => {
      // Restore form data from draft
      Object.keys(data).forEach((key) => {
        if (key in methods.getValues()) {
          methods.setValue(key as keyof SurveyFormValues, data[key], { shouldValidate: false });
        }
      });
      setDraftSaved(true);
      setTimeout(() => setDraftSaved(false), 3000);
    },
    onSave: () => {
      setDraftSaved(true);
      setTimeout(() => setDraftSaved(false), 2000);
    },
  });

  // Watch form values for auto-saving
  const formValues = methods.watch();
  useEffect(() => {
    // Only auto-save if form has meaningful data
    const hasData = formValues.stressfulTasks?.length > 0 || 
                   formValues.timeValue || 
                   formValues.email !== (authState.type === "authenticated" ? authState.user.email : (emailFromUrl || ""));
    
    if (hasData) {
      draftSaving.autoSave(formValues);
    }
  }, [formValues, draftSaving, authState, emailFromUrl]);

  // Add version handling for potential cache issues
  useEffect(() => {
    const handleVersionMismatch = (error: any) => {
      if (error?.versionMismatch || error?.name === "ChunkLoadError") {
        console.warn("Version mismatch detected, may need cache refresh");
      }
    };

    // Check for version mismatch in survey submission errors
    if (submitError) {
      handleVersionMismatch(submitError);
    }
  }, [submitError]);

  useEffect(() => {
    const page = pageRef.current;
    const floatingElements = floatingElementsRef.current;

    if (!page || !floatingElements) return;

    // Skip animations on mobile for better performance
    if (isMobile) return;

    // Parallax effect on scroll
    const handleScroll = () => {
      const scrollY = window.scrollY;
      
      // Parallax floating elements
      const floatingChildren = floatingElements.children;
      Array.from(floatingChildren).forEach((child, index) => {
        const element = child as HTMLElement;
        const speed = 0.15 + (index * 0.08);
        const yOffset = scrollY * speed;
        element.style.transform = `translate3d(0, ${yOffset}px, 0)`;
      });
    };

    // Smooth scroll performance optimization
    let ticking = false;
    const optimizedScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', optimizedScroll, { passive: true });

    // Cursor following effect (desktop only)
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const pageRect = page.getBoundingClientRect();
      
      if (clientY >= pageRect.top && clientY <= pageRect.bottom) {
        const x = ((clientX - pageRect.left) / pageRect.width) * 100;
        const y = ((clientY - pageRect.top) / pageRect.height) * 100;
        
        page.style.setProperty('--mouse-x', `${x}%`);
        page.style.setProperty('--mouse-y', `${y}%`);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Cleanup
    return () => {
      window.removeEventListener('scroll', optimizedScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isMobile]);

  // Mobile keyboard handling
  useEffect(() => {
    if (!isMobile) return;

    const handleViewportChange = () => {
      // Adjust viewport when keyboard appears
      const viewport = window.visualViewport;
      if (viewport) {
        document.documentElement.style.setProperty('--viewport-height', `${viewport.height}px`);
      }
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportChange);
      return () => {
        window.visualViewport?.removeEventListener('resize', handleViewportChange);
      };
    }
  }, [isMobile]);

  const triggerValidation = async () => {
    let fieldsToValidate: (keyof SurveyFormValues)[] = [];
    
    switch (step) {
      case 1:
        fieldsToValidate = ["stressfulTasks", "stressfulTasksOther", "currentHandling"];
        break;
      case 2:
        fieldsToValidate = ["timeValue", "excitedFeatures", "extraTimeUsage"];
        break;
      case 3:
        fieldsToValidate = ["pricingPreference", "paymentPreference"];
        break;
      case 4:
        fieldsToValidate = ["wantsEarlyAccess"];
        break;
      case 5:
        fieldsToValidate = ["email"];
        break;
      default:
        return true;
    }
    
    const isValid = await methods.trigger(fieldsToValidate);
    
    // Additional validation for conditional fields
    if (step === 1) {
      const stressfulTasks = methods.getValues("stressfulTasks");
      const stressfulTasksOther = methods.getValues("stressfulTasksOther");
      
      if (stressfulTasks?.includes("other") && (!stressfulTasksOther || stressfulTasksOther.trim() === "")) {
        methods.setError("stressfulTasksOther", {
          type: "required",
          message: "Please specify what other stressful task you meant."
        });
        return false;
      }
    }
    
    return isValid;
  };

  const handleNext = async () => {
    const isValid = await triggerValidation();
    if (isValid) {
      if (step < totalSteps) {
        setStep(step + 1);
      } else {
        try {
          const formData = methods.getValues();
          // Add version information for better error tracking
          const submissionData = {
            ...formData,
            version: "2024.1.0", // Updated to match backend expected version
          };
          submitSurvey(submissionData);
        } catch (submissionError) {
          console.error("Error preparing survey data:", submissionError);
          // This will be caught by the error boundary if it's a render error
          throw submissionError;
        }
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const progress = (step / totalSteps) * 100;

  // Get current step errors for display
  const getCurrentStepErrors = () => {
    const { errors } = methods.formState;
    switch (step) {
      case 1:
        return {
          stressfulTasks: errors.stressfulTasks,
          stressfulTasksOther: errors.stressfulTasksOther,
          currentHandling: errors.currentHandling,
        };
      case 2:
        return {
          timeValue: errors.timeValue,
          excitedFeatures: errors.excitedFeatures,
          extraTimeUsage: errors.extraTimeUsage,
        };
      case 3:
        return {
          pricingPreference: errors.pricingPreference,
          paymentPreference: errors.paymentPreference,
        };
      case 4:
        return {
          wantsEarlyAccess: errors.wantsEarlyAccess,
        };
      case 5:
        return {
          email: errors.email,
        };
      default:
        return {};
    }
  };

  const currentStepErrors = getCurrentStepErrors();
  const hasErrors = Object.values(currentStepErrors).some(error => error);

  // Set up delayed navigation after thank you screen shows
  useEffect(() => {
    if (isSubmitted) {
      const timer = setTimeout(() => {
        if (authState.type === "authenticated") {
          navigate("/dashboard");
        } else {
          navigate("/");
        }
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isSubmitted, navigate, authState]);

  // Show thank you screen if just submitted
  if (isSubmitted) {

    return (
      <div ref={pageRef} className={styles.surveyContainer}>
        {/* Floating Background Elements */}
        <div ref={floatingElementsRef} className={styles.floatingElements}>
          <div className={`${styles.floatingElement} ${styles.element1}`}>
            <CheckCircle />
          </div>
          <div className={`${styles.floatingElement} ${styles.element2}`}>
            <Star />
          </div>
          <div className={`${styles.floatingElement} ${styles.element3}`}></div>
        </div>

        {/* Glass Morphism Overlay */}
        <div className={styles.glassOverlay}></div>

        <div className={styles.thankYouCard}>
          <CheckCircle className={styles.thankYouIcon} />
          <h1 className={styles.thankYouTitle}>Thank You!</h1>
          <p className={styles.thankYouText}>
            Your insights are incredibly valuable and will help us build a better Omni.
          </p>
          <p className={styles.redirectText}>
            {authState.type === "authenticated" 
              ? "Redirecting you to dashboard..." 
              : "Redirecting you to homepage..."
            }
          </p>
        </div>
      </div>
    );
  }

  // Show survey form (accessible to everyone)
  return (
    <>
      <Helmet>
        <title>Omni Waitlist Survey</title>
        <meta name="description" content="Help us shape the future of Omni by completing this short survey." />
      </Helmet>
      <div ref={pageRef} className={styles.surveyContainer}>
        {/* Floating Background Elements */}
        <div ref={floatingElementsRef} className={styles.floatingElements}>
          <div className={`${styles.floatingElement} ${styles.element1}`}>
            <FileText />
          </div>
          <div className={`${styles.floatingElement} ${styles.element2}`}>
            <Users />
          </div>
          <div className={`${styles.floatingElement} ${styles.element3}`}>
            <Target />
          </div>
          <div className={`${styles.floatingElement} ${styles.element4}`}></div>
          <div className={`${styles.floatingElement} ${styles.element5}`}>
            <TrendingUp />
          </div>
          <div className={`${styles.floatingElement} ${styles.element6}`}></div>
        </div>

        {/* Glass Morphism Overlay */}
        <div className={styles.glassOverlay}></div>

        <div className={styles.surveyCard}>
          <div className={styles.progressContainer}>
            <Progress value={progress} className={styles.progressBar} />
            <div className={styles.progressInfo}>
              <span className={styles.progressLabel}>
                Step {step} of {totalSteps}
              </span>
              {draftSaved && (
                <span className={styles.draftSaved}>
                  <Save size={14} />
                  Draft saved
                </span>
              )}
            </div>
          </div>

          <FormProvider {...methods}>
            <form onSubmit={(e) => e.preventDefault()} className={styles.form}>
              {step === 1 && <div><SurveyStep1 /></div>}
              {step === 2 && (
                <div>
                  <SurveyErrorBoundary onError={(error, errorInfo) => {
                    console.error("SurveyStep2 error:", error, errorInfo);
                    // Try to recover by moving to next step if possible
                    if (step < totalSteps) {
                      setTimeout(() => setStep(step + 1), 2000);
                    }
                  }}>
                    <SurveyStep2 />
                  </SurveyErrorBoundary>
                </div>
              )}
              {step === 3 && <div><SurveyStep3 /></div>}
              {step === 4 && <div><SurveyStep4 /></div>}
              {step === 5 && (
                <div className={styles.stepContainer}>
                  <h2 className={styles.stepTitle}>Your Email</h2>
                  <div className={styles.questionGroup}>
                    <Input
                      {...methods.register("email")}
                      type="email"
                      placeholder="Enter your email address"
                      error={methods.formState.errors.email?.message}
                      disabled={authState.type === "authenticated"}
                      readOnly={!!emailFromUrl && authState.type !== "authenticated"}
                      autoComplete="email"
                      inputMode="email"
                    />
                    <p className={styles.emailNote}>
                      {emailFromUrl && authState.type !== "authenticated" 
                        ? "This email was automatically filled from your waitlist signup."
                        : "We'll use this to match your survey with your waitlist entry."
                      }
                    </p>
                  </div>
                </div>
              )}
              
              {hasErrors && (
                <div className={styles.errorSummary}>
                  <h4 className={styles.errorSummaryTitle}>Please complete the following:</h4>
                  <ul className={styles.errorList}>
                    {Object.entries(currentStepErrors).map(([field, error]) => (
                      error && (
                        <li key={field} className={styles.errorItem}>
                          {error.message}
                        </li>
                      )
                    ))}
                  </ul>
                </div>
              )}
            </form>
          </FormProvider>

          <div className={styles.navigation}>
            {step > 1 ? (
              <Button variant="ghost" onClick={handleBack} disabled={isPending}>
                <ArrowLeft size={16} />
                Back
              </Button>
            ) : (
              <div />
            )}
            <Button onClick={handleNext} disabled={isPending || hasErrors}>
              {isPending ? (
                <>
                  <Loader2 className={styles.spinner} />
                  {step === totalSteps ? "Submitting..." : "Validating..."}
                </>
              ) : step === totalSteps ? (
                "Submit Survey"
              ) : (
                "Next"
              )}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

// Main component wrapped with error boundary
export default function SurveyPage() {
  const handleSurveyError = (error: Error, errorInfo: React.ErrorInfo) => {
    console.error("Survey page error:", error, errorInfo);
    
    // Track error for analytics (you could replace this with your error tracking service)
    try {
      const errorDetails = {
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        url: window.location.href,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
      };
      
      // Example: Send to analytics or error tracking service
      console.log("Survey error tracked:", errorDetails);
    } catch (trackingError) {
      console.error("Failed to track survey error:", trackingError);
    }
  };

  return (
    <SurveyErrorBoundary onError={handleSurveyError}>
      <SurveyPageContent />
    </SurveyErrorBoundary>
  );
}