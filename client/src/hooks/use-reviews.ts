import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type CreateReviewRequest, type GenerateTestsRequest, type Review, type TestCase, type TestPlanResponse } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export function useReviews() {
  return useQuery<Review[]>({
    queryKey: [api.reviews.list.path],
    queryFn: async () => {
      const res = await fetch(api.reviews.list.path);
      if (!res.ok) throw new Error("Failed to fetch reviews");
      return res.json();
    },
  });
}

export function useReview(id: number) {
  return useQuery<TestPlanResponse>({
    queryKey: [api.reviews.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.reviews.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch review");
      return res.json();
    },
    refetchInterval: (query) => {
      const status = query.state.data?.review?.status;
      return (status === "pending" || status === "processing") ? 3000 : false;
    },
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const triggerGen = useTriggerGeneration();

  return useMutation({
    mutationFn: async (data: CreateReviewRequest) => {
      const res = await fetch(api.reviews.create.path, {
        method: api.reviews.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to create review");
      }
      return res.json() as Promise<Review>;
    },
    onSuccess: (data: Review) => {
      queryClient.invalidateQueries({ queryKey: [api.reviews.list.path] });
      toast({
        title: "Review Created",
        description: "Your review has been started successfully.",
      });
      triggerGen.mutate(data.id);
      setLocation(`/reviews/${data.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useTriggerGeneration() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.reviews.generate.path, { id });
      const res = await fetch(url, {
        method: api.reviews.generate.method,
      });
      if (!res.ok) throw new Error("Failed to start generation");
      return res.json();
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [api.reviews.get.path, id] });
      toast({
        title: "Analysis Started",
        description: "Generating test cases...",
      });
    },
  });
}
