"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreateServiceTypeInput, UpdateServiceTypeInput } from "@/lib/validations/service";
import type { ApiResponse } from "@/types";

export interface ServiceType {
  id: string;
  name: string;
  basePrice: number;
  estimatedMinutes: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

async function fetchServiceTypes(isActive?: string): Promise<ServiceType[]> {
  const params = new URLSearchParams();
  if (isActive !== undefined && isActive !== "") {
    params.set("isActive", isActive);
  }

  const suffix = params.toString();
  const res = await fetch(`/api/service-types${suffix ? `?${suffix}` : ""}`);
  const json: ApiResponse<ServiceType[]> = await res.json();

  if (!json.success) {
    throw new Error(json.error.message);
  }

  return json.data;
}

export function useServiceTypes(isActive?: string) {
  return useQuery({
    queryKey: ["service-types", isActive],
    queryFn: () => fetchServiceTypes(isActive),
  });
}

export function useCreateServiceType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateServiceTypeInput) => {
      const res = await fetch("/api/service-types", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json: ApiResponse<ServiceType> = await res.json();
      if (!json.success) throw new Error(json.error.message);
      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["service-types"] });
    },
  });
}

export function useUpdateServiceType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateServiceTypeInput }) => {
      const res = await fetch(`/api/service-types/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json: ApiResponse<ServiceType> = await res.json();
      if (!json.success) throw new Error(json.error.message);
      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["service-types"] });
    },
  });
}

export function useDeleteServiceType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/service-types/${id}`, {
        method: "DELETE",
      });
      const json: ApiResponse<{ id: string }> = await res.json();
      if (!json.success) throw new Error(json.error.message);
      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["service-types"] });
    },
  });
}
