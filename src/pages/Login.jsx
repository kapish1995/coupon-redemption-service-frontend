import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { BadgePercent, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "../auth/AuthContext.jsx";
import { getErrorMessage } from "../api/client.js";
import { Alert, Button, Field } from "../components/Common.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },

    validationSchema: Yup.object({
      email: Yup.string()
        .email("Enter a valid email address")
        .max(254, "Email cannot exceed 254 characters")
        .required("Email is required"),

      password: Yup.string()
        .min(8, "Password must be at least 8 characters")
        .max(128, "Password cannot exceed 128 characters")
        .required("Password is required"),
    }),

    onSubmit: async (values) => {
      setError("");
      setBusy(true);

      try {
        const user = await login(values.email.trim(), values.password);

        navigate(
          user?.role === "Admin"
            ? "/admin/home"
            : "/customer/redeem",
          { replace: true }
        );
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setBusy(false);
      }
    },
  });

  return (
    <div className="login-screen">
      <div className="login-decoration">
        <div className="decoration-orb orb-one" />
        <div className="decoration-orb orb-two" />

        <div className="login-brand">
          <div className="brand-mark">
            <BadgePercent size={22} />
          </div>
          <div>
            <b>StyleKart</b>
            <small>COUPON REDEMPTION SERVICE</small>
          </div>
        </div>

        <div className="login-pitch">
          <div className="eyebrow light">STYLEKART · REWARDS</div>
          <h1>
            Every order.
            <br />
            <em>A little more rewarding.</em>
          </h1>
          <p>
            A secure place to manage promotional coupons and redeem
            eligible orders.
          </p>
          <div className="login-feature">
            <span>
              <LockKeyhole size={17} />
            </span>
            Secure, role-based access
          </div>
        </div>

        <div className="login-copyright">
          © StyleKart · Internal application
        </div>
      </div>

      <div className="login-panel">
        <form
          className="login-form"
          onSubmit={formik.handleSubmit}
          noValidate
        >
          <div className="eyebrow">WELCOME BACK</div>
          <h2>Sign in to your account</h2>
          <p className="muted">
            Use the email address and password provided to you.
          </p>

          <Alert>{error}</Alert>

          <Field
            label="Email address"
            error={formik.touched.email && formik.errors.email}
          >
            <div className="input-icon">
              <Mail size={17} />
              <input
                type="email"
                name="email"
                autoComplete="username"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="you@example.com"
                required
                maxLength={254}
              />
            </div>
          </Field>

          <Field
            label="Password"
            error={formik.touched.password && formik.errors.password}
          >
            <div className="input-icon">
              <LockKeyhole size={17} />
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter your password"
                required
                minLength={8}
                maxLength={128}
              />
            </div>
          </Field>

          <Button block loading={busy} type="submit">
            Sign in <span aria-hidden="true">→</span>
          </Button>

          <div className="login-footnote">
            Accounts are provisioned by an administrator.
            Self-registration is not available.
          </div>
        </form>
      </div>
    </div>
  );
}
