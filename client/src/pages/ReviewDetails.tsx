import { useReview, useTriggerGeneration } from "@/hooks/use-reviews";
import { Layout } from "@/components/Layout";
import { Link, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/Badge";
import { Card, CardContent } from "@/components/ui/card";
import { TestCaseCard } from "@/components/TestCaseCard";
import { 
  ArrowLeft, 
  RefreshCw, 
  GitPullRequest, 
  Code2, 
  AlertTriangle, 
  CheckCircle2,
  Loader2,
  FileText,
  Clock,
  Download,
  Copy,
  Check,
  Filter,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type CategoryFilter = "all" | "functional" | "edge_case" | "regression";

export default function ReviewDetails() {
  const [, params] = useRoute("/reviews/:id");
  const id = parseInt(params?.id || "0");
  const { toast } = useToast();
  
  const { data, isLoading, refetch } = useReview(id);
  const triggerGen = useTriggerGeneration();
  
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [copied, setCopied] = useState(false);

  const filteredTestCases = data?.testCases?.filter(tc => 
    categoryFilter === "all" || tc.category === categoryFilter
  ) || [];

  const groupedTests = {
    functional: data?.testCases?.filter(tc => tc.category === 'functional') || [],
    edge_case: data?.testCases?.filter(tc => tc.category === 'edge_case') || [],
    regression: data?.testCases?.filter(tc => tc.category === 'regression') || [],
  };

  const handleCopyAll = () => {
    if (!data?.testCases) return;
    
    const text = data.testCases.map(tc => {
      const steps = tc.steps?.map((s, i) => `  ${i + 1}. ${s.replace(/^\d+\.\s*/, '')}`).join('\n') || '';
      return `[${tc.category.toUpperCase()}] ${tc.title}\n${tc.description}\n\nSteps:\n${steps}\n\nExpected Result:\n${tc.expectedResult}\n`;
    }).join('\n---\n\n');
    
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({ title: "Copied to clipboard", description: "All test cases have been copied." });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    if (!data?.testCases || !data?.review) return;
    
    const content = {
      review: {
        id: data.review.id,
        title: data.review.title,
        prUrl: data.review.prUrl,
        createdAt: data.review.createdAt,
        status: data.review.status
      },
      testCases: data.testCases.map(tc => ({
        category: tc.category,
        title: tc.title,
        description: tc.description,
        steps: tc.steps,
        expectedResult: tc.expectedResult
      }))
    };
    
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `test-cases-review-${id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({ title: "Exported successfully", description: "Test cases have been downloaded as JSON." });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="h-8 w-48 bg-muted rounded-lg animate-pulse" />
          <div className="h-48 w-full bg-muted rounded-2xl animate-pulse" />
          <div className="grid gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-48 w-full bg-muted rounded-2xl animate-pulse" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (!data || !data.review) {
    return (
      <Layout>
        <div className="text-center py-24">
          <div className="w-20 h-20 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-10 h-10 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Review Not Found</h2>
          <p className="text-muted-foreground mb-2">This review may have been deleted or doesn't exist.</p>
          <p className="text-sm text-muted-foreground mb-8">Check the dashboard for available reviews.</p>
          <Link href="/">
            <Button data-testid="button-back-home">Back to Dashboard</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const { review, testCases } = data;
  const isProcessing = review.status === "processing" || review.status === "pending";

  const statusSteps = [
    { key: "pending", label: "Pending", icon: Clock },
    { key: "processing", label: "Analyzing", icon: Loader2 },
    { key: "completed", label: "Complete", icon: CheckCircle2 },
  ];

  const currentStepIndex = review.status === "failed" ? -1 : 
    statusSteps.findIndex(s => s.key === review.status);

  const categoryFilters: { value: CategoryFilter; label: string; count: number; color: string }[] = [
    { value: "all", label: "All Tests", count: testCases?.length || 0, color: "bg-muted" },
    { value: "functional", label: "Functional", count: groupedTests.functional.length, color: "bg-[hsl(var(--tag-functional-bg))]" },
    { value: "edge_case", label: "Edge Cases", count: groupedTests.edge_case.length, color: "bg-[hsl(var(--tag-edge-bg))]" },
    { value: "regression", label: "Regression", count: groupedTests.regression.length, color: "bg-[hsl(var(--tag-regression-bg))]" },
  ];

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        {/* Back Button */}
        <Link href="/">
          <Button variant="ghost" size="sm" className="mb-6 -ml-2 text-muted-foreground hover:text-foreground" data-testid="button-back">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>

        {/* Hero Card */}
        <Card className="mb-8 overflow-hidden border-2 shadow-xl">
          <div className="bg-gradient-to-br from-primary/5 via-purple-500/5 to-pink-500/5 p-8">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              <div className="space-y-4 flex-1">
                {/* Title */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-gradient-to-br from-primary to-purple-600 rounded-xl shadow-lg">
                    <GitPullRequest className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">
                      {review.title || "Untitled Review"}
                    </h1>
                    <div className="flex items-center gap-2 text-muted-foreground mt-2">
                      <Code2 className="w-4 h-4" />
                      <span className="font-mono text-sm">
                        {review.prUrl ? review.prUrl.replace('https://github.com/', '') : `Review ID: ${review.id}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status Lifecycle */}
                <div className="pl-[52px]">
                  {review.status === "failed" ? (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 w-fit">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="text-sm font-medium">Analysis Failed</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      {statusSteps.map((step, idx) => {
                        const isActive = idx === currentStepIndex;
                        const isCompleted = idx < currentStepIndex;
                        const Icon = step.icon;
                        
                        return (
                          <div key={step.key} className="flex items-center gap-2">
                            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                              isActive 
                                ? step.key === "completed" 
                                  ? "bg-green-500/10 text-green-600 dark:text-green-400"
                                  : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                                : isCompleted 
                                  ? "bg-green-500/10 text-green-600 dark:text-green-400" 
                                  : "bg-muted text-muted-foreground"
                            }`}>
                              <Icon className={`w-4 h-4 ${isActive && step.key === "processing" ? "animate-spin" : ""}`} />
                              {step.label}
                            </div>
                            {idx < statusSteps.length - 1 && (
                              <ChevronRight className="w-4 h-4 text-muted-foreground" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Meta Info */}
                <div className="flex items-center gap-4 text-sm text-muted-foreground pl-[52px]">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {formatDistanceToNow(new Date(review.createdAt || new Date()), { addSuffix: true })}
                  </span>
                  {testCases && testCases.length > 0 && (
                    <span className="flex items-center gap-1">
                      <FileText className="w-4 h-4" />
                      {testCases.length} test cases
                    </span>
                  )}
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex flex-wrap gap-2">
                {!isProcessing && testCases && testCases.length > 0 && (
                  <>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handleCopyAll}
                      data-testid="button-copy"
                    >
                      {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                      {copied ? "Copied" : "Copy All"}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handleExport}
                      data-testid="button-export"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                  </>
                )}
                {!isProcessing && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => triggerGen.mutate(id)}
                    disabled={triggerGen.isPending}
                    data-testid="button-reanalyze"
                  >
                    {triggerGen.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4 mr-2" />
                    )}
                    Re-Analyze
                  </Button>
                )}
              </div>
            </div>
          </div>
          
          {isProcessing && (
            <div className="bg-primary/5 border-t p-6">
              <div className="flex items-center justify-center gap-4 text-primary">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 rounded-full blur-lg animate-pulse" />
                  <Loader2 className="w-6 h-6 relative animate-spin" />
                </div>
                <div className="text-center">
                  <p className="font-medium">Generating test cases for your QA team...</p>
                  <p className="text-sm text-muted-foreground">This usually takes 15-30 seconds</p>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Test Cases Section */}
        <div className="space-y-6">
          {/* Header with Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-2xl font-bold">Test Cases</h2>
            
            {testCases && testCases.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <Filter className="w-4 h-4 text-muted-foreground" />
                {categoryFilters.map((filter) => (
                  <Button
                    key={filter.value}
                    variant={categoryFilter === filter.value ? "default" : "outline"}
                    size="sm"
                    className="h-8 rounded-full"
                    onClick={() => setCategoryFilter(filter.value)}
                    data-testid={`filter-${filter.value}`}
                  >
                    {filter.label}
                    <span className="ml-1.5 text-xs opacity-70">({filter.count})</span>
                  </Button>
                ))}
              </div>
            )}
          </div>

          <AnimatePresence mode="popLayout">
            {testCases && testCases.length > 0 ? (
              filteredTestCases.length > 0 ? (
                <div className="grid gap-4">
                  {filteredTestCases.map((tc, idx) => (
                    <TestCaseCard key={tc.id} testCase={tc} index={idx} />
                  ))}
                </div>
              ) : (
                <Card className="border-2 border-dashed">
                  <CardContent className="py-12 text-center">
                    <Filter className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No {categoryFilter.replace('_', ' ')} tests</h3>
                    <p className="text-muted-foreground mb-4">
                      No test cases match this filter category.
                    </p>
                    <Button variant="outline" size="sm" onClick={() => setCategoryFilter("all")}>
                      Show All Tests
                    </Button>
                  </CardContent>
                </Card>
              )
            ) : !isProcessing ? (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
              >
                <Card className="border-2 border-dashed">
                  <CardContent className="py-16 text-center">
                    <div className="w-20 h-20 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
                      <FileText className="w-10 h-10 text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No test cases yet</h3>
                    <p className="text-muted-foreground max-w-md mx-auto mb-2">
                      The analysis hasn't produced test cases. This can happen if:
                    </p>
                    <ul className="text-sm text-muted-foreground max-w-md mx-auto mb-8 space-y-1">
                      <li>The diff content was too short or empty</li>
                      <li>The code changes were unclear or ambiguous</li>
                      <li>There was an issue during analysis</li>
                    </ul>
                    <Button onClick={() => triggerGen.mutate(id)} disabled={triggerGen.isPending} data-testid="button-try-again">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Try Again
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}
