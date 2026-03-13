import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useUser } from "@/contexts/UserContext";
import { RIDE_TYPES, ROUTE_LENGTHS, TERRAIN_PREFERENCES, SCENERY_PREFERENCES } from "@/const";
import { ChevronRight, ChevronLeft, Check } from "lucide-react";
import { useLocation } from "wouter";

type Step = "rideType" | "routeLength" | "terrain" | "scenery" | "complete";

interface Preferences {
  rideType?: string;
  routeLength?: string;
  terrainPreference?: string;
  sceneryPreference?: string;
}

export default function Onboarding() {
  const { updatePreferences, setHasCompletedOnboarding } = useUser();
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState<Step>("rideType");
  const [preferences, setPreferences] = useState<Preferences>({});
  const [isSaving, setIsSaving] = useState(false);

  const steps: Step[] = ["rideType", "routeLength", "terrain", "scenery"];

  const handleSelect = (key: keyof Preferences, value: string) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1]);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1]);
    }
  };

  const handleComplete = async () => {
    setIsSaving(true);
    try {
      await updatePreferences(preferences);
      setHasCompletedOnboarding(true);
      setLocation("/");
    } catch (error) {
      console.error("Failed to save preferences:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case "rideType":
        return !!preferences.rideType;
      case "routeLength":
        return !!preferences.routeLength;
      case "terrain":
        return !!preferences.terrainPreference;
      case "scenery":
        return !!preferences.sceneryPreference;
      default:
        return false;
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case "rideType":
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">你喜欢怎么骑？</h2>
              <p className="text-muted-foreground">选择你最常进行的骑行类型</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {RIDE_TYPES.map((type) => (
                <Card
                  key={type.value}
                  className={`cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
                    preferences.rideType === type.value
                      ? "bg-primary/20 border-primary ring-2 ring-primary"
                      : "bg-card hover:bg-secondary"
                  }`}
                  onClick={() => handleSelect("rideType", type.value)}
                >
                  <CardContent className="p-6 flex flex-col items-center text-center">
                    <div className="text-4xl mb-3">{type.icon}</div>
                    <h3 className="font-semibold text-lg mb-1">{type.label}</h3>
                    <p className="text-sm text-muted-foreground">{type.description}</p>
                    {preferences.rideType === type.value && (
                      <div className="mt-3 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <Check className="w-4 h-4 text-primary-foreground" />
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case "routeLength":
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">你通常骑多远？</h2>
              <p className="text-muted-foreground">选择你喜欢的骑行距离</p>
            </div>
            <div className="space-y-4">
              {ROUTE_LENGTHS.map((length) => (
                <Card
                  key={length.value}
                  className={`cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
                    preferences.routeLength === length.value
                      ? "bg-primary/20 border-primary ring-2 ring-primary"
                      : "bg-card hover:bg-secondary"
                  }`}
                  onClick={() => handleSelect("routeLength", length.value)}
                >
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="text-3xl">{length.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{length.label}</h3>
                      <p className="text-sm text-muted-foreground">{length.range}</p>
                    </div>
                    {preferences.routeLength === length.value && (
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <Check className="w-4 h-4 text-primary-foreground" />
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case "terrain":
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">你喜欢什么样的路况？</h2>
              <p className="text-muted-foreground">选择你偏好的地形类型</p>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {TERRAIN_PREFERENCES.map((terrain) => (
                <Card
                  key={terrain.value}
                  className={`cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
                    preferences.terrainPreference === terrain.value
                      ? "bg-primary/20 border-primary ring-2 ring-primary"
                      : "bg-card hover:bg-secondary"
                  }`}
                  onClick={() => handleSelect("terrainPreference", terrain.value)}
                >
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="text-3xl">{terrain.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{terrain.label}</h3>
                      <p className="text-sm text-muted-foreground">{terrain.description}</p>
                    </div>
                    {preferences.terrainPreference === terrain.value && (
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <Check className="w-4 h-4 text-primary-foreground" />
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case "scenery":
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">你喜欢什么样的风景？</h2>
              <p className="text-muted-foreground">选择你喜欢的沿途风景</p>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {SCENERY_PREFERENCES.map((scenery) => (
                <Card
                  key={scenery.value}
                  className={`cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
                    preferences.sceneryPreference === scenery.value
                      ? "bg-primary/20 border-primary ring-2 ring-primary"
                      : "bg-card hover:bg-secondary"
                  }`}
                  onClick={() => handleSelect("sceneryPreference", scenery.value)}
                >
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="text-3xl">{scenery.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{scenery.label}</h3>
                      <p className="text-sm text-muted-foreground">{scenery.description}</p>
                    </div>
                    {preferences.sceneryPreference === scenery.value && (
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <Check className="w-4 h-4 text-primary-foreground" />
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* 进度条 */}
      <div className="px-4 pt-6 pb-2">
        <div className="flex items-center gap-2">
          {steps.map((step, index) => (
            <div key={step} className="flex-1 flex items-center gap-2">
              <div
                className={`h-2 flex-1 rounded-full transition-colors ${
                  steps.indexOf(currentStep) >= index ? "bg-primary" : "bg-secondary"
                }`}
              />
            </div>
          ))}
        </div>
        <div className="text-center mt-2 text-sm text-muted-foreground">
          步骤 {steps.indexOf(currentStep) + 1} / {steps.length}
        </div>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 px-4 py-6 overflow-y-auto">
        {renderStep()}
      </div>

      {/* 底部按钮 */}
      <div className="px-4 py-6 border-t border-border safe-bottom">
        <div className="flex gap-3">
          {currentStep !== "rideType" && (
            <Button
              variant="outline"
              className="flex-1"
              onClick={handleBack}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              上一步
            </Button>
          )}
          <Button
            className="flex-1"
            onClick={handleNext}
            disabled={!canProceed() || isSaving}
          >
            {currentStep === "scenery" ? (
              isSaving ? "保存中..." : "完成"
            ) : (
              <>
                下一步
                <ChevronRight className="w-4 h-4 ml-1" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
