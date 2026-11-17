
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Plus, Search, ArrowUpRight, Ticket, Users, ReceiptText, RotateCcw, Save, Pause, Play, Trash2, Eye } from "lucide-react";
import { api, unwrap, getErrorMessage } from "../api/client.js";
import { Alert, Button, DataTable, Empty, Field, Loading, PageTitle, Pagination, Status, BackLink } from "../components/Common.jsx";
import { dateInputIST, dateTime, discountLabel, money, toISOStringFromIST } from "../utils/format.js";
import { fetchAdminList, fetchCoupon, fetchCustomer, fetchAdminRedemption } from "../services/adminService.js";

function useList(path, filters) {
  const query = useQuery({
    queryKey: ["admin-list", path, filters],
    queryFn: () => fetchAdminList(path, filters),
  });
  return {
    ...(query.data || { items: [], page: 1, pageSize: 20, total: 0 }),
    loading: query.isPending,
    error: query.error ? getErrorMessage(query.error) : "",
    reload: query.refetch,
  };
}

export default function CouponForm({initial,onSubmit,busy,error,submitLabel}) {
  const identityLocked =
    Boolean(initial.id) && Number(initial.activeRedemptionCount) > 0;

  const formik = useFormik({
    initialValues: initial,
    enableReinitialize: true,
    validationSchema: Yup.object({
      code: Yup.string()
        .matches(/^[A-Z0-9_-]+$/, "Use only uppercase letters, numbers, hyphens or underscores.")
        .min(2, "Coupon code must be at least 2 characters.")
        .max(40, "Coupon code cannot exceed 40 characters.")
        .required("Coupon code is required."),
      discountType: Yup.string()
        .oneOf(["Percentage", "Fixed"])
        .required("Discount type is required."),
      discountValue: Yup.number()
        .typeError("Enter a valid discount value.")
        .when("discountType", {
          is: "Percentage",
          then: schema => schema.integer("Percentage must be a whole number.").min(1, "Minimum percentage is 1.").max(99, "Maximum percentage is 99.").required("Discount value is required."),
          otherwise: schema => schema.moreThan(0, "Discount value must be greater than 0.").required("Discount value is required.")
        }),
      totalUsageLimit: Yup.number()
        .typeError("Enter a valid total usage limit.")
        .integer("Total usage limit must be a whole number.")
        .min(1, "Total usage limit must be at least 1.")
        .required("Total usage limit is required."),
      perCustomerUsageLimit: Yup.number()
        .typeError("Enter a valid per-customer usage limit.")
        .integer("Per-customer usage limit must be a whole number.")
        .min(1, "Per-customer usage limit must be at least 1.")
        .required("Per-customer usage limit is required."),
      validFrom: Yup.string().required("Valid from date is required."),
      validUntil: Yup.string().required("Valid until date is required."),
      description: Yup.string().max(500, "Description cannot exceed 500 characters.")
    }),
    onSubmit: values => onSubmit(values)
  });

  const set = (key, value) => formik.setFieldValue(key, value);

  return <form className="form-card" onSubmit={formik.handleSubmit} noValidate>
    <Alert>{error}</Alert>
    <div className="form-grid">
      <Field label="Coupon code" error={formik.touched.code && formik.errors.code}>
        <input name="code" value={formik.values.code||""} onChange={e=>set("code",e.target.value.toUpperCase())} onBlur={formik.handleBlur} required minLength={2} maxLength={40} pattern="[A-Z0-9_-]+" disabled={identityLocked}/>
      </Field>
      <Field label="Discount type" error={formik.touched.discountType && formik.errors.discountType}>
        <select name="discountType" value={formik.values.discountType||"Percentage"} onChange={formik.handleChange} onBlur={formik.handleBlur} disabled={identityLocked}><option>Percentage</option><option>Fixed</option></select>
      </Field>
      <Field label={formik.values.discountType==="Fixed"?"Discount value (INR)":"Discount value (%)"} hint={formik.values.discountType==="Fixed"?"Enter INR, up to 2 decimal places. Example: 150.50":"Whole number from 1 to 99."} error={formik.touched.discountValue && formik.errors.discountValue}>
        <input name="discountValue" type="number" min={formik.values.discountType==="Fixed"?"0.01":"1"} max={formik.values.discountType==="Percentage"?"99":undefined} step={formik.values.discountType==="Fixed"?"0.01":"1"} value={formik.values.discountValue??""} onChange={formik.handleChange} onBlur={formik.handleBlur} required disabled={identityLocked}/>
      </Field>
      <Field label="Total usage limit" error={formik.touched.totalUsageLimit && formik.errors.totalUsageLimit}>
        <input name="totalUsageLimit" type="number" min="1" step="1" value={formik.values.totalUsageLimit??""} onChange={formik.handleChange} onBlur={formik.handleBlur} required/>
      </Field>
      <Field label="Per-customer usage limit" error={formik.touched.perCustomerUsageLimit && formik.errors.perCustomerUsageLimit}>
        <input name="perCustomerUsageLimit" type="number" min="1" step="1" value={formik.values.perCustomerUsageLimit??""} onChange={formik.handleChange} onBlur={formik.handleBlur} required/>
      </Field>
      <Field label="Valid from (IST)" hint="The service evaluates the supplied timestamp." error={formik.touched.validFrom && formik.errors.validFrom}>
        <input name="validFrom" type="datetime-local" value={formik.values.validFrom||""} onChange={formik.handleChange} onBlur={formik.handleBlur} required disabled={identityLocked}/>
      </Field>
      <Field label="Valid until (IST)" error={formik.touched.validUntil && formik.errors.validUntil}>
        <input name="validUntil" type="datetime-local" value={formik.values.validUntil||""} onChange={formik.handleChange} onBlur={formik.handleBlur} required/>
      </Field>
      <Field label="Description" className="full-field" error={formik.touched.description && formik.errors.description}>
        <textarea name="description" rows="3" maxLength="500" value={formik.values.description||""} onChange={formik.handleChange} onBlur={formik.handleBlur} placeholder="Optional description"/>
      </Field>
    </div>
    <div className="form-actions"><Button type="submit" loading={busy}><Save size={16}/>{submitLabel}</Button></div>
  </form>;
}

