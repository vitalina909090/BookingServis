import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useLogin } from "@/features/auth/api";
import { AuthCard, GoogleButton, OrDivider } from "@/features/auth/components/AuthParts";
import { loginSchema, type LoginValues } from "@/features/auth/schemas";
import { getErrorMessage } from "@/shared/api/apiError";
import { FormField } from "@/shared/components/FormField";
import { Button } from "@/shared/ui/Button";

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const googleFailed = searchParams.get("error") === "google";
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginValues) =>
    login.mutate(values, { onSuccess: () => navigate("/profile") });

  return (
    <AuthCard title="Welcome back">
      {googleFailed && (
        <p role="alert" className="text-sm text-red-500">
          Google sign-in failed. Please try again.
        </p>
      )}
      {login.isError && (
        <p role="alert" className="text-sm text-red-500">
          {getErrorMessage(login.error, "Login failed. Please try again.")}
        </p>
      )}

      <GoogleButton href="/api/auth/external/google" />
      <OrDivider />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <FormField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Button type="submit" size="lg" className="w-full" disabled={login.isPending}>
          {login.isPending ? "Logging in..." : "Log in"}
        </Button>
      </form>

      <p className="text-center text-sm text-ink-muted">
        Don’t have an account?{" "}
        <Link to="/register" className="text-accent">
          Create one
        </Link>
      </p>
    </AuthCard>
  );
}
