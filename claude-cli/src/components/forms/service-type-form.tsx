"use client";

import { useEffect } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  createServiceTypeSchema,
  type CreateServiceTypeInput,
  type UpdateServiceTypeInput,
} from "@/lib/validations/service";
import {
  useCreateServiceType,
  useUpdateServiceType,
  type ServiceType,
} from "@/hooks/use-service-types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface ServiceTypeFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  serviceType?: ServiceType | null;
}

type ServiceTypeFormValues = CreateServiceTypeInput & {
  isActive: boolean;
};

const serviceTypeFormSchema = createServiceTypeSchema.extend({
  isActive: z.boolean().default(true),
});

export function ServiceTypeForm({
  open,
  onOpenChange,
  serviceType,
}: ServiceTypeFormProps) {
  const isEditing = !!serviceType;
  const createServiceType = useCreateServiceType();
  const updateServiceType = useUpdateServiceType();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ServiceTypeFormValues>({
    resolver: zodResolver(serviceTypeFormSchema) as Resolver<ServiceTypeFormValues>,
    values: serviceType
      ? {
          name: serviceType.name,
          basePrice: serviceType.basePrice,
          estimatedMinutes: serviceType.estimatedMinutes,
          isActive: serviceType.isActive,
        }
      : {
          name: "",
          basePrice: 0,
          estimatedMinutes: 30,
          isActive: true,
        },
  });

  useEffect(() => {
    register("isActive");
  }, [register]);

  async function onSubmit(data: ServiceTypeFormValues) {
    try {
      if (isEditing && serviceType) {
        const payload: UpdateServiceTypeInput = {
          name: data.name,
          basePrice: data.basePrice,
          estimatedMinutes: data.estimatedMinutes,
          isActive: data.isActive,
        };
        await updateServiceType.mutateAsync({ id: serviceType.id, data: payload });
        toast.success("Servico atualizado com sucesso");
      } else {
        await createServiceType.mutateAsync({
          name: data.name,
          basePrice: data.basePrice,
          estimatedMinutes: data.estimatedMinutes,
        });
        toast.success("Servico criado com sucesso");
      }

      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao salvar servico");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar Servico" : "Novo Servico"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize as informacoes do servico."
              : "Cadastre um novo servico para orcamentos e ordens de servico."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input id="name" placeholder="Ex.: Lavagem completa" {...register("name")} />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="basePrice">Preco Base (R$)</Label>
              <Input
                id="basePrice"
                type="number"
                step="0.01"
                min="0"
                {...register("basePrice")}
              />
              {errors.basePrice && (
                <p className="text-xs text-destructive">{errors.basePrice.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="estimatedMinutes">Tempo Estimado (min)</Label>
              <Input
                id="estimatedMinutes"
                type="number"
                step="1"
                min="1"
                {...register("estimatedMinutes")}
              />
              {errors.estimatedMinutes && (
                <p className="text-xs text-destructive">
                  {errors.estimatedMinutes.message}
                </p>
              )}
            </div>
          </div>

          {isEditing && (
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-1">
                <Label htmlFor="isActive">Servico ativo</Label>
                <p className="text-xs text-muted-foreground">
                  Servicos inativos deixam de aparecer nos formularios.
                </p>
              </div>
              <Switch
                id="isActive"
                checked={watch("isActive")}
                onCheckedChange={(checked) =>
                  setValue("isActive", checked, { shouldDirty: true })
                }
              />
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Salvando..." : isEditing ? "Atualizar" : "Criar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
