import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router";
import { useRegister } from "@/features/auth/api";
import { AuthCard, GoogleButton, OrDivider } from "@/features/auth/components/AuthParts";
import { registerSchema, type RegisterValues } from "@/features/auth/schemas";
import { getErrorMessage } from "@/shared/api/apiError";
import { FormField } from "@/shared/components/FormField";
import { Button } from "@/shared/ui/Button";

export function RegisterPage() {
  const navigate = useNavigate();
  const registerUser = useRegister();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      password: "",
      asOwner: false,
    },
  });

  // Google sign-up uses the same owner choice as the email form
  const asOwner = watch("asOwner");

  const onSubmit = (values: RegisterValues) =>
    registerUser.mutate(values, { onSuccess: () => navigate("/profile") });

  return (
    <AuthCard title="Create your account">
      {registerUser.isError && (
        <p role="alert" className="text-sm text-red-500">
          {getErrorMessage(
            registerUser.error,
            "Registration failed. Please try again.",
          )}
        </p>
      )}

      <GoogleButton href={`/api/auth/external/google?asOwner=${asOwner}`} />
      <OrDivider />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="First name"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register("firstName")}
          />
          <FormField
            label="Last name"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register("lastName")}
          />
        </div>
        <FormField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <FormField
          label="Phone (optional)"
          type="tel"
          autoComplete="tel"
          error={errors.phoneNumber?.message}
          {...register("phoneNumber")}
        />
        <div className="space-y-1">
          <FormField
            label="Password"
            type="password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <p className="text-xs text-ink-muted">
            Use 8+ characters with upper and lower case letters, a number and a special character.
          </p>
        </div>

        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" {...register("asOwner")} />
          <span>I am a property owner (I want to post listings)</span>
        </label>

        <Button type="submit" size="lg" className="w-full" disabled={registerUser.isPending}>
          {registerUser.isPending ? "Creating..." : "Create account"}
        </Button>
        <Button
          variant="dark"
          size="lg"
          className="w-full"
          onClick={() => {
            // "Sign up as a Host" submits the same form with the owner role set
            setValue("asOwner", true);
            void handleSubmit(onSubmit)();
          }}
        >
          Sign up as a Host
        </Button>
      </form>

      <p className="text-center text-sm text-ink-muted">
        Already have an account?{" "}
        <Link to="/login" className="text-accent">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
