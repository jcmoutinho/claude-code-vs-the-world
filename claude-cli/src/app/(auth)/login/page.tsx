"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Droplets } from "lucide-react";

import { loginSchema, type LoginInput } from "@/lib/validations/user";
import { usePublicBranding } from "@/hooks/use-config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { data: branding } = usePublicBranding();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginInput) {
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        toast.error("Email ou senha incorretos.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      toast.error("Erro ao fazer login. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-[2rem] border border-border/60 bg-background/92 shadow-2xl backdrop-blur md:grid-cols-[1.08fr_0.92fr]">
        <div className="relative hidden min-h-[680px] overflow-hidden md:block">
          <Image
            src={branding?.logoUrl || "/login-hero.png"}
            alt="Ilustracao de abertura do sistema"
            fill
            priority
            className="object-cover"
            unoptimized={branding?.logoUrl?.startsWith("/uploads/")}
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-slate-950/80 via-slate-900/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-10 text-white">
            <div className="max-w-md space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/14 px-4 py-2 text-sm font-medium backdrop-blur">
                <Droplets className="h-4 w-4" />
                Operacao mais fluida desde a recepcao
              </div>
              <h2 className="text-4xl font-bold tracking-tight">
                Controle seu lava-jato com uma entrada mais visual.
              </h2>
              <p className="text-sm leading-6 text-cyan-50/90">
                Clientes, ordens de servico, fila e catalogo em um unico painel para a equipe.
              </p>
            </div>
          </div>
        </div>

        <div className="flex min-h-[680px] items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex flex-col items-center gap-3 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                <Droplets className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <h1 className="text-3xl font-bold tracking-tight">
                  {branding?.businessName || "AquaWash"}
                </h1>
                <p className="text-sm text-muted-foreground">
                  Sistema de Gestao de Lava-Jato
                </p>
              </div>
            </div>

            <Card className="border-border/70 shadow-xl shadow-slate-950/5">
              <CardHeader className="text-center">
                <CardTitle>Entrar</CardTitle>
                <CardDescription>
                  Informe suas credenciais para acessar o sistema.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      autoComplete="email"
                      disabled={isLoading}
                      {...register("email")}
                    />
                    {errors.email && (
                      <p className="text-xs text-destructive">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Senha</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Sua senha"
                      autoComplete="current-password"
                      disabled={isLoading}
                      {...register("password")}
                    />
                    {errors.password && (
                      <p className="text-xs text-destructive">
                        {errors.password.message}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading}
                  >
                    {isLoading ? "Entrando..." : "Entrar"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
