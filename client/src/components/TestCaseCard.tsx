import { type TestCase } from "@shared/schema";
import { Badge } from "./Badge";
import { Card } from "./Card";
import { CheckCircle2, AlertCircle, PlayCircle, HelpCircle } from "lucide-react";
import { motion } from "framer-motion";

interface TestCaseCardProps {
  testCase: TestCase;
  index: number;
}

export function TestCaseCard({ testCase, index }: TestCaseCardProps) {
  const getCategoryBadge = (category: string) => {
    switch (category) {
      case "functional":
        return <Badge variant="functional">Functional</Badge>;
      case "edge_case":
        return <Badge variant="edge">Edge Case</Badge>;
      case "regression":
        return <Badge variant="regression">Regression</Badge>;
      default:
        return <Badge variant="outline">{category}</Badge>;
    }
  };

  const getIcon = (category: string) => {
    switch (category) {
      case "functional": return <CheckCircle2 className="w-5 h-5 text-[hsl(var(--tag-functional))]" />;
      case "edge_case": return <AlertCircle className="w-5 h-5 text-[hsl(var(--tag-edge))]" />;
      case "regression": return <PlayCircle className="w-5 h-5 text-[hsl(var(--tag-regression))]" />;
      default: return <HelpCircle className="w-5 h-5 text-muted-foreground" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="p-5 border-l-4 border-l-primary/20 hover:border-l-primary transition-all group">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 opacity-80 group-hover:opacity-100 transition-opacity">
              {getIcon(testCase.category)}
            </div>
            <div>
              <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                {testCase.title}
              </h4>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                {testCase.description}
              </p>
            </div>
          </div>
          {getCategoryBadge(testCase.category)}
        </div>

        <div className="mt-5 pl-8 space-y-4">
          {/* Steps - Full Width for better readability */}
          {testCase.steps && testCase.steps.length > 0 && (
            <div className="bg-secondary/40 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  How to Test
                </span>
              </div>
              <div className="space-y-2">
                {testCase.steps.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-sm text-foreground/90 leading-relaxed">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5">{step.replace(/^\d+\.\s*/, '')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Expected Result - Highlighted */}
          <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="text-xs font-bold text-green-700 dark:text-green-400 uppercase tracking-wider">
                What Success Looks Like
              </span>
            </div>
            <p className="text-sm text-foreground/90 leading-relaxed">
              {testCase.expectedResult}
            </p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
