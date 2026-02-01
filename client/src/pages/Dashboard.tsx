import { useReviews } from "@/hooks/use-reviews";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/Badge";
import { Layout } from "@/components/Layout";
import { 
  Plus, 
  ArrowRight, 
  GitPullRequest, 
  FileCode, 
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Zap,
  TrendingUp,
  ListChecks
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: reviews, isLoading } = useReviews();

  const stats = {
    total: reviews?.length || 0,
    completed: reviews?.filter(r => r.status === 'completed').length || 0,
    processing: reviews?.filter(r => r.status === 'processing').length || 0,
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "processing":
        return <Loader2 className="w-4 h-4 text-amber-500 animate-spin" />;
      case "failed":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge variant="success">Complete</Badge>;
      case "processing":
        return <Badge variant="warning">Analyzing</Badge>;
      case "failed":
        return <Badge variant="error">Failed</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-purple-500/5 to-pink-500/10 p-8 lg:p-12">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                <Zap className="w-4 h-4" />
                AI-Powered Test Generation
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">
                Review Dashboard
              </h1>
              <p className="text-muted-foreground max-w-lg text-lg">
                Analyze pull requests and automatically generate comprehensive test plans that your QA team will love.
              </p>
            </div>
            
            <Link href="/new">
              <Button size="lg" className="shadow-xl shadow-primary/25 text-base px-8 h-14 rounded-xl glow" data-testid="button-new-review">
                <Plus className="w-5 h-5 mr-2" />
                New Review
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-primary/10 rounded-full blur-2xl" />
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Reviews</p>
                    <p className="text-4xl font-bold mt-1">{stats.total}</p>
                  </div>
                  <div className="p-3 bg-primary/10 rounded-xl">
                    <ListChecks className="w-6 h-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-green-500/10 rounded-full blur-2xl" />
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Completed</p>
                    <p className="text-4xl font-bold mt-1 text-green-600 dark:text-green-400">{stats.completed}</p>
                  </div>
                  <div className="p-3 bg-green-500/10 rounded-xl">
                    <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/10 rounded-full blur-2xl" />
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                    <p className="text-4xl font-bold mt-1 text-amber-600 dark:text-amber-400">{stats.processing}</p>
                  </div>
                  <div className="p-3 bg-amber-500/10 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Reviews List Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Reviews</h2>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-28 w-full bg-muted rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : !reviews || reviews.length === 0 ? (
            <Card className="border-2 border-dashed">
              <CardContent className="py-16 text-center">
                <div className="mx-auto w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mb-6">
                  <GitPullRequest className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No reviews yet</h3>
                <p className="text-muted-foreground max-w-md mx-auto mb-8">
                  Create your first review to automatically generate test cases from code changes.
                </p>
                <Link href="/new">
                  <Button size="lg" data-testid="button-create-first">
                    <Plus className="w-5 h-5 mr-2" />
                    Create Your First Review
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {reviews.map((review, i) => (
                <motion.div
                  key={review.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link href={`/reviews/${review.id}`}>
                    <Card className="group card-hover cursor-pointer" data-testid={`card-review-${review.id}`}>
                      <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <div className="p-3 bg-muted rounded-xl group-hover:bg-primary/10 transition-colors">
                              {review.prUrl ? (
                                <GitPullRequest className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                              ) : (
                                <FileCode className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                              )}
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-3 flex-wrap">
                                <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
                                  {review.title || `Review #${review.id}`}
                                </h3>
                                {getStatusBadge(review.status)}
                              </div>
                              <p className="text-sm text-muted-foreground font-mono">
                                {review.prUrl 
                                  ? review.prUrl.replace('https://github.com/', '') 
                                  : 'Raw Diff Input'}
                              </p>
                              <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {formatDistanceToNow(new Date(review.createdAt || new Date()), { addSuffix: true })}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors hidden sm:block">
                              View Details
                            </span>
                            <div className="p-2 bg-muted rounded-full group-hover:bg-primary group-hover:text-white transition-all">
                              <ArrowRight className="w-4 h-4" />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
