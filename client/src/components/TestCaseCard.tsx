import { type TestCase } from "@shared/schema";
import { Badge } from "./Badge";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, AlertCircle, RotateCcw, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

interface TestCaseCardProps {
  testCase: TestCase;
  index: number;
}

export function TestCaseCard({ testCase, index }: TestCaseCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const getCategoryStyle = (category: string) => {
    switch (category) {
      case "functional":
        return { 
          badge: <Badge variant="functional">Functional</Badge>,
          icon: <CheckCircle2 className="w-5 h-5" />,
          color: "text-[hsl(var(--tag-functional))]",
          bg: "bg-[hsl(var(--tag-functional-bg))]"
        };
      case "edge_case":
        return { 
          badge: <Badge variant="edge">Edge Case</Badge>,
          icon: <AlertCircle className="w-5 h-5" />,
          color: "text-[hsl(var(--tag-edge))]",
          bg: "bg-[hsl(var(--tag-edge-bg))]"
        };
      case "regression":
        return { 
          badge: <Badge variant="regression">Regression</Badge>,
          icon: <RotateCcw className="w-5 h-5" />,
          color: "text-[hsl(var(--tag-regression))]",
          bg: "bg-[hsl(var(--tag-regression-bg))]"
        };
      default:
        return { 
          badge: <Badge variant="secondary">{category}</Badge>,
          icon: <CheckCircle2 className="w-5 h-5" />,
          color: "text-muted-foreground",
          bg: "bg-muted"
        };
    }
  };

  const style = getCategoryStyle(testCase.category);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      data-testid={`testcase-${testCase.id}`}
    >
      <Card className="overflow-hidden border-2 hover:border-primary/20 transition-all">
        {/* Header */}
        <div 
          className="p-5 cursor-pointer"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className={`p-2.5 rounded-xl ${style.bg} ${style.color}`}>
                {style.icon}
              </div>
              <div className="space-y-1">
                <h4 className="font-semibold text-lg leading-snug">
                  {testCase.title}
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {testCase.description}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {style.badge}
              <ChevronRight className={`w-5 h-5 text-muted-foreground transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
            </div>
          </div>
        </div>

        {/* Expanded Content */}
        {isExpanded && (
          <div className="px-5 pb-5 pt-0">
            <div className="pl-[52px] space-y-4">
              {/* Steps */}
              {testCase.steps && testCase.steps.length > 0 && (
                <div className="bg-muted/50 rounded-xl p-5">
                  <h5 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-muted flex items-center justify-center text-[10px]">1</span>
                    How to Test
                  </h5>
                  <div className="space-y-3">
                    {testCase.steps.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-4">
                        <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary text-sm font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="text-sm leading-relaxed pt-1">
                          {step.replace(/^\d+\.\s*/, '')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Expected Result */}
              <div className="bg-green-500/5 dark:bg-green-500/10 border border-green-500/20 rounded-xl p-5">
                <h5 className="text-xs font-bold text-green-700 dark:text-green-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  What Success Looks Like
                </h5>
                <p className="text-sm leading-relaxed">
                  {testCase.expectedResult}
                </p>
              </div>
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
