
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

export function CustomerDetail() {
  const {userId}=useParams();const queryClient=useQueryClient();const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [notice,setNotice]=useState("");
  const userQuery=useQuery({queryKey:["admin-customer",userId],queryFn:()=>fetchCustomer(userId),enabled:Boolean(userId)});
  const user=userQuery.data;const loading=userQuery.isPending;

  const formik=useFormik({
    enableReinitialize:true,
    initialValues:{name:user?.name||"",status:user?.status||"Active"},
    validationSchema:Yup.object({
      name:Yup.string().min(2,"Name must be at least 2 characters.").max(100,"Name cannot exceed 100 characters.").required("Full name is required."),
      status:Yup.string().oneOf(["Active","Inactive"]).required("Account status is required.")
    }),
    onSubmit:async values=>{
      setBusy(true);setError("");setNotice("");
      try{const d=unwrap(await api.patch(`/admin/users/${userId}`,{name:values.name,status:values.status}));queryClient.setQueryData(["admin-customer",userId],d.user);await queryClient.invalidateQueries({queryKey:["admin-list","/admin/users"]});setNotice("Customer account updated.")}
      catch(e){setError(getErrorMessage(e))}
      finally{setBusy(false)}
    }
  });

  if(loading)return <Loading/>;if(!user)return <Alert>{error||(userQuery.error?getErrorMessage(userQuery.error):"Customer not found")}</Alert>;
  return <><BackLink to="/admin/users"/><PageTitle eyebrow="CUSTOMER ACCOUNT" title={user.name} description={user.email} action={<Status value={user.status}/>}/><Alert type="success">{notice}</Alert>
    <form className="form-card narrow-form" onSubmit={formik.handleSubmit} noValidate>
      <h2>Account settings</h2><p className="muted">Only name and account status can be updated here.</p><Alert>{error}</Alert>
      <Field label="Full name" error={formik.touched.name&&formik.errors.name}>
        <input name="name" value={formik.values.name||""} onChange={formik.handleChange} onBlur={formik.handleBlur} required minLength={2} maxLength={100}/>
      </Field>
      <Field label="Email address"><input value={user.email||""} disabled/></Field>
      <Field label="Account status" error={formik.touched.status&&formik.errors.status}>
        <select name="status" value={formik.values.status} onChange={formik.handleChange} onBlur={formik.handleBlur}><option>Active</option><option>Inactive</option></select>
      </Field>
      <div className="form-actions"><Button type="submit" loading={busy}><Save size={16}/> Save changes</Button></div>
    </form>
  </>;
}

