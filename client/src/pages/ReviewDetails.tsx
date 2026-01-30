import { useReview, useTriggerGeneration } from "@/hooks/use-reviews";
import { Layout } from "@/components/Layout";
import { Link, useRoute } from "wouter";
import { Button } from "@/components/Button";
import { Badge } from "@/components/Badge";
import { Card, CardContent } from "@/components/Card";
import { TestCaseCard } from "@/components/TestCaseCard";
import { ArrowLeft, RefreshCw, GitPullRequest, Code2, AlertTriangle, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ReviewDetails() {
  const [, params] = useRoute("/reviews/:id");
  const id = parseInt(params?.id || "0");
  
  const { data, isLoading, refetch } = useReview(id);
  const triggerGen = useTriggerGeneration();

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="h-8 w-1/3 bg-secondary/50 rounded animate-pulse" />
          <div className="h-32 w-full bg-secondary/50 rounded-xl animate-pulse" />
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-40 w-full bg-secondary/50 rounded-xl animate-pulse" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (!data || !data.review) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="text-xl font-bold">Review Not Found</h2>
          <Link href="/">
            <Button className="mt-4">Back to Dashboard</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const { review, testCases } = data;
  const isProcessing = review.status === "processing" || review.status === "pending";

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm" className="pl-0 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Status:</span>
            {review.status === "completed" && <Badge variant="success">Analysis Complete</Badge>}
            {review.status === "processing" && <Badge variant="warning" className="animate-pulse">Analyzing...</Badge>}
            {review.status === "pending" && <Badge variant="secondary">Pending</Badge>}
            {review.status === "failed" && <Badge variant="error">Failed</Badge>}
          </div>
        </div>

        {/* Overview Card */}
        <Card className="mb-8 overflow-hidden border-2 bg-gradient-to-br from-card to-secondary/20">
          <div className="p-6 md:p-8">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
                    <GitPullRequest className="w-6 h-6" />
                  </div>
                  <h1 className="text-2xl font-bold tracking-tight">
                    {review.title || "Untitled Review"}
                  </h1>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground pl-[3.25rem]">
                  <Code2 className="w-4 h-4" />
                  <span className="font-mono text-sm">
                    {review.prUrl ? review.prUrl.replace('https://github.com/', '') : `ID: ${review.id}`}
                  </span>
                </div>
              </div>
              
              {!isProcessing && (
                <Button 
                  variant="outline" 
                  onClick={() => triggerGen.mutate(id)}
                  isLoading={triggerGen.isPending}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Re-Analyze
                </Button>
              )}
            </div>
            
            {review.diffContent && (
               <div className="mt-6">
                 <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Diff Snippet</div>
                 <div className="bg-secondary/50 rounded-lg p-4 font-mono text-xs overflow-x-auto max-h-40 text-muted-foreground">
                   {review.diffContent.slice(0, 300)}...
                 </div>
               </div>
            )}
          </div>
          
          {isProcessing && (
            <div className="bg-primary/5 p-4 border-t border-primary/10 flex items-center justify-center gap-3 text-primary animate-pulse">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span className="text-sm font-medium">Generating test plan based on code changes...</span>
            </div>
          )}
        </Card>

        {/* Test Cases Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              Generated Test Plan
              <Badge variant="secondary" className="ml-2">{testCases?.length || 0}</Badge>
            </h2>
          </div>

          <AnimatePresence mode="popLayout">
            {testCases && testCases.length > 0 ? (
              <div className="grid gap-6">
                {testCases.map((tc, idx) => (
                  <TestCaseCard key={tc.id} testCase={tc} index={idx} />
                ))}
              </div>
            ) : !isProcessing ? (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="text-center py-20 bg-secondary/10 rounded-xl border border-dashed"
              >
                <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium">No test cases generated</h3>
                <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                  The analysis didn't produce any specific test cases. This might happen if the diff is empty or too ambiguous.
                </p>
                <Button className="mt-6" variant="outline" onClick={() => triggerGen.mutate(id)}>
                  Try Again
                </Button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}
