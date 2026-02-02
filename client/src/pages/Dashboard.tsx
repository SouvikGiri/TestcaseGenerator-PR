import { useReviews } from "@/hooks/use-reviews";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/Badge";
import { Layout } from "@/components/Layout";
import { Input } from "@/components/ui/input";
import { 
  Plus, 
  ArrowRight, 
  GitPullRequest, 
  FileCode, 
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  TrendingUp,
  ListChecks,
  Search,
  Filter,
  X
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo } from "react";

type StatusFilter = "all" | "completed" | "processing" | "pending" | "failed";

export default function Dashboard() {
  const { data: reviews, isLoading } = useReviews();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const filteredReviews = useMemo(() => {
    if (!reviews) return [];
    
    return reviews.filter(review => {
      const matchesSearch = searchQuery === "" || 
        review.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        review.prUrl?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === "all" || review.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [reviews, searchQuery, statusFilter]);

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

  const statusFilters: { value: StatusFilter; label: string; count: number }[] = [
    { value: "all", label: "All", count: reviews?.length || 0 },
    { value: "completed", label: "Completed", count: stats.completed },
    { value: "processing", label: "Processing", count: stats.processing },
    { value: "pending", label: "Pending", count: reviews?.filter(r => r.status === 'pending').length || 0 },
    { value: "failed", label: "Failed", count: reviews?.filter(r => r.status === 'failed').length || 0 },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-purple-500/5 to-pink-500/10 p-8 lg:p-12">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">
                Review Dashboard
              </h1>
              <p className="text-muted-foreground max-w-lg text-lg">
                Analyze pull requests and generate comprehensive test plans for your QA team.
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

        {/* Search and Filters */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by title or PR URL..."
                className="pl-10 h-11 bg-muted/30"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={() => setSearchQuery("")}
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Status Filter Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-4 h-4 text-muted-foreground mr-1" />
            {statusFilters.map((filter) => (
              <Button
                key={filter.value}
                variant={statusFilter === filter.value ? "default" : "outline"}
                size="sm"
                className="h-8 rounded-full"
                onClick={() => setStatusFilter(filter.value)}
                data-testid={`filter-${filter.value}`}
              >
                {filter.label}
                <span className="ml-1.5 text-xs opacity-70">({filter.count})</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Reviews List Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {statusFilter === "all" ? "All Reviews" : `${statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)} Reviews`}
              {searchQuery && <span className="text-muted-foreground ml-2">matching "{searchQuery}"</span>}
            </h2>
            <span className="text-sm text-muted-foreground">{filteredReviews.length} results</span>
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
                <div className="mx-auto w-20 h-20 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-2xl flex items-center justify-center mb-6">
                  <GitPullRequest className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Welcome, QA Team!</h3>
                <p className="text-muted-foreground max-w-md mx-auto mb-2">
                  This tool helps you generate test cases automatically from code changes.
                </p>
                <p className="text-muted-foreground max-w-md mx-auto mb-8 text-sm">
                  Simply paste a GitHub PR link or a diff, and we'll create step-by-step test instructions you can follow.
                </p>
                <Link href="/new">
                  <Button size="lg" data-testid="button-create-first">
                    <Plus className="w-5 h-5 mr-2" />
                    Create Your First Review
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : filteredReviews.length === 0 ? (
            <Card className="border-2 border-dashed">
              <CardContent className="py-12 text-center">
                <div className="mx-auto w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mb-4">
                  <Search className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No matching reviews</h3>
                <p className="text-muted-foreground max-w-md mx-auto mb-6">
                  Try adjusting your search or filter to find what you're looking for.
                </p>
                <Button variant="outline" onClick={() => { setSearchQuery(""); setStatusFilter("all"); }}>
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="space-y-4">
                {filteredReviews.map((review, i) => (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ delay: i * 0.03 }}
                    layout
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
                              <div className="space-y-1.5">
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
                                <div className="flex items-center gap-4 text-xs text-muted-foreground pt-0.5">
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
            </AnimatePresence>
          )}
        </div>
      </div>
    </Layout>
  );
}
