import { useState } from "react";
import { useCreateReview } from "@/hooks/use-reviews";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { GitPullRequest, FileCode, ArrowLeft, Sparkles, Link2, FileText, Loader2 } from "lucide-react";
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
        {/* Header */}
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm" className="mb-4 -ml-2 text-muted-foreground hover:text-foreground" data-testid="button-back">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          
          <div className="flex items-center gap-4 mb-3">
            <div className="p-3 bg-gradient-to-br from-primary to-purple-600 rounded-xl shadow-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Create New Review</h1>
              <p className="text-muted-foreground mt-1">
                Provide a PR URL or paste a diff to generate test cases
              </p>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <Card className="shadow-xl border-2">
          <CardContent className="p-0">
            <Tabs defaultValue="url" onValueChange={setActiveTab} className="w-full">
              {/* Tab Headers */}
              <div className="border-b bg-muted/30 p-1.5">
                <TabsList className="grid w-full grid-cols-2 h-auto p-1 bg-muted/50 rounded-lg">
                  <TabsTrigger 
                    value="url" 
                    className="py-3 px-4 rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all flex items-center gap-2"
                    data-testid="tab-url"
                  >
                    <Link2 className="w-4 h-4" />
                    <span className="font-medium">From GitHub URL</span>
                  </TabsTrigger>
                  <TabsTrigger 
                    value="diff"
                    className="py-3 px-4 rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all flex items-center gap-2"
                    data-testid="tab-diff"
                  >
                    <FileText className="w-4 h-4" />
                    <span className="font-medium">Paste Raw Diff</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              <form onSubmit={handleSubmit}>
                {/* URL Tab Content */}
                <TabsContent value="url" className="m-0 p-6 space-y-6">
                  <div className="space-y-3">
                    <label className="text-sm font-semibold flex items-center gap-2">
                      <GitPullRequest className="w-4 h-4 text-muted-foreground" />
                      Pull Request URL
                    </label>
                    <div className="relative">
                      <Input
                        placeholder="https://github.com/owner/repo/pull/123"
                        className="h-14 text-base pl-4 pr-4 font-mono bg-muted/30 border-2 focus:border-primary/50"
                        value={prUrl}
                        onChange={(e) => setPrUrl(e.target.value)}
                        data-testid="input-pr-url"
                      />
                    </div>
                    <p className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-amber-500">*</span>
                      The repository must be public for automatic diff fetching
                    </p>
                  </div>

                  <div className="bg-muted/30 rounded-xl p-4 space-y-2">
                    <h4 className="font-medium text-sm">What happens next?</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        We'll fetch the diff from GitHub
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        AI analyzes the code changes
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        Generate QA-friendly test cases
                      </li>
                    </ul>
                  </div>
                </TabsContent>

                {/* Diff Tab Content */}
                <TabsContent value="diff" className="m-0 p-6 space-y-6">
                  <div className="space-y-3">
                    <label className="text-sm font-semibold flex items-center gap-2">
                      <FileCode className="w-4 h-4 text-muted-foreground" />
                      Diff Content
                    </label>
                    <Textarea
                      placeholder="diff --git a/src/file.ts b/src/file.ts
--- a/src/file.ts
+++ b/src/file.ts
@@ -1,5 +1,6 @@
 function example() {
+  // New code here
   return true;
 }"
                      className="min-h-[320px] font-mono text-sm leading-relaxed resize-none p-4 bg-muted/30 border-2 focus:border-primary/50"
                      value={diffContent}
                      onChange={(e) => setDiffContent(e.target.value)}
                      data-testid="input-diff-content"
                    />
                    <p className="text-sm text-muted-foreground">
                      Paste the output from <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">git diff</code> or copy from your PR
                    </p>
                  </div>
                </TabsContent>

                {/* Submit Button */}
                <div className="p-6 pt-0">
                  <Button 
                    type="submit" 
                    size="lg"
                    className="w-full h-14 text-base font-semibold shadow-lg shadow-primary/20 rounded-xl" 
                    disabled={isInvalid || createReview.isPending}
                    data-testid="button-analyze"
                  >
                    {createReview.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Analyzing Code Changes...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 mr-2" />
                        Analyze & Generate Test Plan
                      </>
                    )}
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
