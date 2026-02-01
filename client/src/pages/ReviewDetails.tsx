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
  Sparkles,
  Clock
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";

export default function ReviewDetails() {
  const [, params] = useRoute("/reviews/:id");
  const id = parseInt(params?.id || "0");
  
  const { data, isLoading, refetch } = useReview(id);
  const triggerGen = useTriggerGeneration();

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
          <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Review Not Found</h2>
          <p className="text-muted-foreground mb-6">This review may have been deleted or doesn't exist.</p>
          <Link href="/">
            <Button data-testid="button-back-home">Back to Dashboard</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const { review, testCases } = data;
  const isProcessing = review.status === "processing" || review.status === "pending";

  const groupedTests = {
    functional: testCases?.filter(tc => tc.category === 'functional') || [],
    edge_case: testCases?.filter(tc => tc.category === 'edge_case') || [],
    regression: testCases?.filter(tc => tc.category === 'regression') || [],
  };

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
              <div className="space-y-4">
                {/* Status Badge */}
                <div className="flex items-center gap-3">
                  {review.status === "completed" && (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 text-green-600 dark:text-green-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="text-sm font-medium">Analysis Complete</span>
                    </div>
                  )}
                  {review.status === "processing" && (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 shimmer">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm font-medium">Analyzing...</span>
                    </div>
                  )}
                  {review.status === "pending" && (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm font-medium">Pending</span>
                    </div>
                  )}
                  {review.status === "failed" && (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="text-sm font-medium">Failed</span>
                    </div>
                  )}
                </div>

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
              
              {!isProcessing && (
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => triggerGen.mutate(id)}
                  disabled={triggerGen.isPending}
                  className="shrink-0"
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
          
          {isProcessing && (
            <div className="bg-primary/5 border-t p-6">
              <div className="flex items-center justify-center gap-4 text-primary">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 rounded-full blur-lg animate-pulse" />
                  <Sparkles className="w-6 h-6 relative animate-pulse" />
                </div>
                <div className="text-center">
                  <p className="font-medium">AI is analyzing your code changes...</p>
                  <p className="text-sm text-muted-foreground">This usually takes 15-30 seconds</p>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Test Cases Section */}
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold">Generated Test Plan</h2>
              <Badge variant="secondary" className="text-base px-3">
                {testCases?.length || 0}
              </Badge>
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            {testCases && testCases.length > 0 ? (
              <div className="space-y-8">
                {/* Functional Tests */}
                {groupedTests.functional.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-1 h-6 rounded-full bg-[hsl(var(--tag-functional))]" />
                      <h3 className="text-lg font-semibold">Functional Tests</h3>
                      <Badge variant="functional">{groupedTests.functional.length}</Badge>
                    </div>
                    <div className="grid gap-4">
                      {groupedTests.functional.map((tc, idx) => (
                        <TestCaseCard key={tc.id} testCase={tc} index={idx} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Edge Cases */}
                {groupedTests.edge_case.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-1 h-6 rounded-full bg-[hsl(var(--tag-edge))]" />
                      <h3 className="text-lg font-semibold">Edge Cases</h3>
                      <Badge variant="edge">{groupedTests.edge_case.length}</Badge>
                    </div>
                    <div className="grid gap-4">
                      {groupedTests.edge_case.map((tc, idx) => (
                        <TestCaseCard key={tc.id} testCase={tc} index={idx} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Regression Tests */}
                {groupedTests.regression.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-1 h-6 rounded-full bg-[hsl(var(--tag-regression))]" />
                      <h3 className="text-lg font-semibold">Regression Tests</h3>
                      <Badge variant="regression">{groupedTests.regression.length}</Badge>
                    </div>
                    <div className="grid gap-4">
                      {groupedTests.regression.map((tc, idx) => (
                        <TestCaseCard key={tc.id} testCase={tc} index={idx} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : !isProcessing ? (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
              >
                <Card className="border-2 border-dashed">
                  <CardContent className="py-16 text-center">
                    <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No test cases generated</h3>
                    <p className="text-muted-foreground max-w-md mx-auto mb-6">
                      The analysis didn't produce specific test cases. This might happen if the diff is empty or too ambiguous.
                    </p>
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
