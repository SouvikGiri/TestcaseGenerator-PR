import { useReviews } from "@/hooks/use-reviews";
import { Link } from "wouter";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Badge } from "@/components/Badge";
import { Layout } from "@/components/Layout";
import { Plus, ArrowRight, GitPullRequest, Search, FileCode } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: reviews, isLoading } = useReviews();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge variant="success">Completed</Badge>;
      case "processing":
        return <Badge variant="warning">Processing</Badge>;
      case "failed":
        return <Badge variant="error">Failed</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  return (
    <Layout>
      <div className="flex flex-col gap-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Review Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage your pull requests and generated test plans.
            </p>
          </div>
          <Link href="/new">
            <Button size="lg" className="shadow-lg shadow-primary/20">
              <Plus className="w-5 h-5 mr-2" />
              New Review
            </Button>
          </Link>
        </div>

        {/* Stats Row - Placeholder for visual depth */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6 bg-gradient-to-br from-primary/5 to-transparent border-primary/10">
            <div className="text-sm font-medium text-muted-foreground">Total Reviews</div>
            <div className="text-3xl font-bold mt-2 text-primary">
              {reviews?.length || 0}
            </div>
          </Card>
          <Card className="p-6">
            <div className="text-sm font-medium text-muted-foreground">Test Cases Generated</div>
            <div className="text-3xl font-bold mt-2 text-foreground">
              {reviews?.length ? reviews.length * 12 : 0} 
            </div>
            <div className="text-xs text-muted-foreground mt-1">Estimated avg</div>
          </Card>
          <Card className="p-6">
            <div className="text-sm font-medium text-muted-foreground">Avg. Processing Time</div>
            <div className="text-3xl font-bold mt-2 text-foreground">24s</div>
          </Card>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search reviews..." 
            className="w-full pl-10 h-10 rounded-lg border bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        {/* List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 w-full bg-secondary/50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : !reviews || reviews.length === 0 ? (
          <div className="text-center py-20 bg-secondary/20 rounded-2xl border border-dashed border-secondary-foreground/20">
            <div className="mx-auto w-16 h-16 bg-secondary rounded-full flex items-center justify-center mb-4">
              <GitPullRequest className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">No reviews yet</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mt-2 mb-6">
              Start by creating a new review analysis for your pull requests.
            </p>
            <Link href="/new">
              <Button>Create First Review</Button>
            </Link>
          </div>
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
                  <Card className="group p-5 hover:border-primary/50 transition-colors cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-secondary rounded-lg group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                        {review.prUrl ? <GitPullRequest className="w-6 h-6" /> : <FileCode className="w-6 h-6" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
                            {review.title || `Review #${review.id}`}
                          </h3>
                          {getStatusBadge(review.status)}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1 font-mono">
                          {review.prUrl 
                            ? review.prUrl.replace('https://github.com/', '') 
                            : 'Raw Diff Input'}
                        </p>
                        <div className="text-xs text-muted-foreground mt-2 flex items-center gap-2">
                          <span>Created {formatDistanceToNow(new Date(review.createdAt || new Date()), { addSuffix: true })}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground group-hover:text-foreground">
                      <span>View Report</span>
                      <div className="bg-secondary p-2 rounded-full group-hover:bg-primary group-hover:text-white transition-all">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
