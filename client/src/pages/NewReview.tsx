import { useState } from "react";
import { useCreateReview } from "@/hooks/use-reviews";
import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { GitPullRequest, FileCode, ArrowLeft, Play } from "lucide-react";
import { Link } from "wouter";

export default function NewReview() {
  const [activeTab, setActiveTab] = useState("url");
  const [prUrl, setPrUrl] = useState("");
  const [diffContent, setDiffContent] = useState("");
  
  const createReview = useCreateReview();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === "url") {
      createReview.mutate({ prUrl });
    } else {
      createReview.mutate({ diffContent });
    }
  };

  const isInvalid = activeTab === "url" ? !prUrl.includes("github.com") : diffContent.length < 10;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm" className="pl-0 text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Create New Review</h1>
          <p className="text-muted-foreground mt-2">
            Submit a Pull Request URL or paste a raw diff to generate a comprehensive test plan.
          </p>
        </div>

        <Card className="border-2">
          <CardContent className="p-6">
            <Tabs defaultValue="url" onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8 h-auto p-1 bg-secondary rounded-xl">
                <TabsTrigger 
                  value="url" 
                  className="py-3 rounded-lg data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all"
                >
                  <GitPullRequest className="w-4 h-4 mr-2" />
                  GitHub URL
                </TabsTrigger>
                <TabsTrigger 
                  value="diff"
                  className="py-3 rounded-lg data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all"
                >
                  <FileCode className="w-4 h-4 mr-2" />
                  Raw Diff
                </TabsTrigger>
              </TabsList>

              <form onSubmit={handleSubmit} className="space-y-6">
                <TabsContent value="url" className="mt-0 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Repository Pull Request URL</label>
                    <div className="relative">
                      <GitPullRequest className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                      <Input
                        placeholder="https://github.com/owner/repo/pull/123"
                        className="pl-10 h-12 text-base font-mono"
                        value={prUrl}
                        onChange={(e) => setPrUrl(e.target.value)}
                        required
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Must be a public repository URL.
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="diff" className="mt-0 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Paste Diff Content</label>
                    <Textarea
                      placeholder="diff --git a/file.ts b/file.ts..."
                      className="min-h-[300px] font-mono text-xs leading-relaxed resize-none p-4"
                      value={diffContent}
                      onChange={(e) => setDiffContent(e.target.value)}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Paste the raw output from `git diff` here.
                    </p>
                  </div>
                </TabsContent>

                <div className="pt-4 border-t">
                  <Button 
                    type="submit" 
                    className="w-full h-12 text-base" 
                    disabled={isInvalid}
                    isLoading={createReview.isPending}
                  >
                    <Play className="w-4 h-4 mr-2 fill-current" />
                    Analyze & Generate Test Plan
                  </Button>
                </div>
              </form>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
