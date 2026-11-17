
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

export function CustomerCreate() {
  const queryClient=useQueryClient(); const nav=useNavigate();const [busy,setBusy]=useState(false);const [error,setError]=useState("");

  const formik=useFormik({
    initialValues:{name:"",email:"",password:""},
    validationSchema:Yup.object({
      name:Yup.string().min(2,"Name must be at least 2 characters.").max(100,"Name cannot exceed 100 characters.").required("Full name is required."),
      email:Yup.string().email("Enter a valid email address.").max(254,"Email cannot exceed 254 characters.").required("Email address is required."),
      password:Yup.string().min(8,"Password must be at least 8 characters.").max(128,"Password cannot exceed 128 characters.").required("Password is required.")
    }),
    onSubmit:async values=>{
      setBusy(true);setError("");
      try{await api.post("/admin/users",values);await queryClient.invalidateQueries({queryKey:["admin-list","/admin/users"]});nav("/admin/users")}
      catch(err){setError(getErrorMessage(err))}
      finally{setBusy(false)}
    }
  });

  return <><BackLink to="/admin/users"/><PageTitle eyebrow="ACCOUNT MANAGEMENT" title="Add customer" description="Create a Customer account. The backend assigns the Customer role automatically."/>
    <form className="form-card narrow-form" onSubmit={formik.handleSubmit} noValidate>
      <Alert>{error}</Alert>
      <Field label="Full name" error={formik.touched.name&&formik.errors.name}>
        <input name="name" value={formik.values.name} onChange={formik.handleChange} onBlur={formik.handleBlur} required minLength={2} maxLength={100}/>
      </Field>
      <Field label="Email address" error={formik.touched.email&&formik.errors.email}>
        <input name="email" type="email" value={formik.values.email} onChange={formik.handleChange} onBlur={formik.handleBlur} required maxLength={254}/>
      </Field>
      <Field label="Temporary password" hint="8â€“128 characters. Share credentials securely outside this application." error={formik.touched.password&&formik.errors.password}>
        <input name="password" type="password" value={formik.values.password} onChange={formik.handleChange} onBlur={formik.handleBlur} required minLength={8} maxLength={128}/>
      </Field>
      <div className="form-actions"><Button type="submit" loading={busy}><Plus size={16}/> Create customer</Button></div>
    </form>
  </>;
}

