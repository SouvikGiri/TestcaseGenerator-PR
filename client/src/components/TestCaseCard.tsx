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

        <div className="mt-4 pl-8 grid gap-4 md:grid-cols-2">
          {/* Steps */}
          {testCase.steps && (
            <div className="bg-secondary/30 rounded-lg p-3 text-sm">
              <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider font-bold block mb-2">
                Steps to Reproduce
              </span>
              <ol className="list-decimal list-inside space-y-1 text-foreground/80">
                {testCase.steps.map((step, idx) => (
                  <li key={idx} className="pl-1 marker:text-muted-foreground/50">
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Expected Result */}
          <div className="bg-secondary/30 rounded-lg p-3 text-sm flex flex-col">
            <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider font-bold block mb-2">
              Expected Result
            </span>
            <div className="text-foreground/80 italic flex-1 flex items-center">
              "{testCase.expectedResult}"
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
