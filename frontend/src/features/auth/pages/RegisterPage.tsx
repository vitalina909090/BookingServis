import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router";
import { useRegister } from "@/features/auth/api";
import { registerSchema, type RegisterValues } from "@/features/auth/schemas";
import { getErrorMessage } from "@/shared/api/apiError";
import { FormField } from "@/shared/components/FormField";

export function RegisterPage() {
  const navigate = useNavigate();
  const registerUser = useRegister();
  const {
    register,
    handleSubmit,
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

  const onSubmit = (values: RegisterValues) =>
    registerUser.mutate(values, { onSuccess: () => navigate("/profile") });

  return (
    <div className="max-w-md p-6">
      <h1 className="mb-4 text-xl font-bold">Registration</h1>
      {registerUser.isError && (
        <p role="alert" className="mb-3 text-sm text-red-500">
          {getErrorMessage(
            registerUser.error,
            "Registration failed. Please try again.",
          )}
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="First name *"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register("firstName")}
          />
          <FormField
            label="Last name *"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register("lastName")}
          />
        </div>
        <FormField
          label="Email *"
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
        <FormField
          label="Password *"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register("asOwner")} />I am a property owner
          (I want to post listings)
        </label>
        <button
          type="submit"
          disabled={registerUser.isPending}
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {registerUser.isPending ? "Creating..." : "Register"}
        </button>
        <a
          href={`/api/auth/external/google?asOwner=${watch("asOwner")}`}
          className="block rounded border px-4 py-2 text-center"
        >
          Continue with Google
        </a>
      </form>
      <p className="mt-4 text-sm">
        Already have an account?{" "}
        <Link to="/login" className="text-blue-600">
          Log in
        </Link>
      </p>
    </div>
  );
}
